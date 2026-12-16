import { JSX, useEffect, useState } from "react";
import { Node, parseMarkdown, Text } from "./parser";
import { MathJax } from "better-react-mathjax";

import SyntaxHighlighter from 'react-syntax-highlighter';
import { stackoverflowDark, stackoverflowLight } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { extractFrontmatter, Frontmatter } from "./frontmatter";
import { markdownImages } from "../generated/siteContent";

const DARK_MODE_QUERY = "(prefers-color-scheme: dark)";

function CodeBlock({ language, code }: { language: string; code: string }): JSX.Element {
    const [isDarkMode, setIsDarkMode] = useState(
        () => typeof window !== "undefined" && window.matchMedia?.(DARK_MODE_QUERY).matches === true,
    );

    useEffect(() => {
        if (typeof window.matchMedia !== "function") return;

        const mediaQuery = window.matchMedia(DARK_MODE_QUERY);
        const updateColorScheme = (event: MediaQueryListEvent) => setIsDarkMode(event.matches);
        mediaQuery.addEventListener("change", updateColorScheme);
        return () => mediaQuery.removeEventListener("change", updateColorScheme);
    }, []);

    return (
        <SyntaxHighlighter language={language} style={isDarkMode ? stackoverflowDark : stackoverflowLight}>
            {code}
        </SyntaxHighlighter>
    );
}

function compileText(text: Text, key: number): JSX.Element | null {
    switch (text.type) {
        case "text":
            return <span key={key}>{text.text}</span>
        case "link":
            return <a key={key} className="markdown-link" href={text.src}>{text.text.map((t, index) => compileText(t, index))}</a>
        case "mathline":
            return <span key={key}>{`\\(${text.text}\\)`}</span>
        case "citation": {
            const targetId = `reference-${text.number}`;
            return (
                <sup key={key} className="markdown-citation">
                    <a
                        className="markdown-link"
                        href={`#${targetId}`}
                        onClick={(event) => {
                            event.preventDefault();
                            document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" });
                        }}
                    >
                        [{text.number}]
                    </a>
                </sup>
            );
        }
        case "codeline":
            return <code key={key} className="inline-code">{text.text}</code>
        case "it":
            return <em key={key}>{text.text}</em>
        case "bb":
            return <strong key={key}>{text.text}</strong>
        case "itbb":
            return <span key={key} className="bold-italic">{text.text}</span>
    }
}

function compileTextArray(texts: Text[]): JSX.Element | null {
    let elements = texts.map(compileText);
    return <>{elements}</>;
}

function compileInlineContent(texts: Text[]): JSX.Element | null {
    const content = compileTextArray(texts);
    return texts.some((text) => text.type === "mathline")
        ? <MathJax>{content}</MathJax>
        : content;
}

function compileNode(node: Node, key: number): JSX.Element | null {
    switch (node.type) {
        case "h1":
            return <h1 key={key}>
                {compileTextArray(node.text)}
            </h1>;
        case "h2":
            return <h2 key={key}>
                {compileTextArray(node.text)}
            </h2>
        case "h3":
            return <h3 key={key}>
                {compileTextArray(node.text)}
            </h3>;
        case "h4":
            return <h4 key={key}>
                {compileTextArray(node.text)}
            </h4>;
        case "h5":
            return <h5 key={key}>
                {compileTextArray(node.text)}
            </h5>;
        case "h6":
            return <h6 key={key}>
                {compileTextArray(node.text)}
            </h6>;
        case "subt":
            return <p key={key} className="subtitle">
                {compileTextArray(node.text)}
            </p>;
        case "p":
            return <p key={key}>
                {compileTextArray(node.text)}
            </p>;
        case "mathblock":
            return <MathJax key={key}>
                {`\\[${node.text}\\]`}
            </MathJax>;
        case "codeblock":
            return <CodeBlock key={key} language={node.lang ?? ""} code={node.text} />;
        case "list": {
            const items = node.items.map((item, index) => (
                <li key={index}>{compileInlineContent(item)}</li>
            ));
            return node.ordered
                ? <ol key={key} className="markdown-list" start={node.start}>{items}</ol>
                : <ul key={key} className="markdown-list">{items}</ul>;
        }
        case "table":
            return (
                <div key={key} className="markdown-table-wrapper">
                    <table className="markdown-table">
                        <thead>
                            <tr>
                                {node.header.map((cell, index) => {
                                    const alignment = node.alignments[index];
                                    return (
                                        <th
                                            key={index}
                                            style={alignment ? { textAlign: alignment } : undefined}
                                        >
                                            {compileInlineContent(cell)}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {node.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {row.map((cell, index) => {
                                        const alignment = node.alignments[index];
                                        return (
                                            <td
                                                key={index}
                                                style={alignment ? { textAlign: alignment } : undefined}
                                            >
                                                {compileInlineContent(cell)}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        case "bibliography":
            return (
                <section key={key} className="markdown-bibliography">
                    <h2>{node.title}</h2>
                    <ol className="markdown-reference-list">
                        {node.entries.map((entry) => (
                            <li
                                key={entry.number}
                                id={`reference-${entry.number}`}
                            >
                                <span className="markdown-reference-number">[{entry.number}]</span>
                                {" "}{compileInlineContent(entry.text)}
                            </li>
                        ))}
                    </ol>
                </section>
            );
        case "img": {
            const src = markdownImages[node.src];
            if (!src) {
                throw new Error(`Markdown image "${node.src}" was not found in src/images.`);
            }
            return <img key={key} src={src} alt={node.text} />;
        }
    }
}

function compileMaybeMathNode(node: Node, key: number): JSX.Element | null {
    if (node.input === "text" && node.text.some((x) => x.type === "mathline")) {
        return <MathJax key={key}>{compileNode(node, key)}</MathJax>;
    }
    return compileNode(node, key);
}

function compileNodeArray(nodes: Node[]) : JSX.Element | null {
    return <>{nodes.map((node, i) => compileMaybeMathNode(node, i))}</>;
}

function extractPlainText(texts: Text[]): string {
    return texts.map((text) => {
        if (text.type === "citation") return `[${text.number}]`;
        if (text.type === "link") return extractPlainText(text.text);
        return text.text;
    }).join('');
}

export function compileMarkdown(markdown: string): JSX.Element | null {
    const { content } = extractFrontmatter(markdown);
    let nodes: Node[] | null = parseMarkdown(content);

    if (nodes === null) {
        return null;
    }

    return compileNodeArray(nodes);
}

export function compileMarkdownPreview(markdown: string): JSX.Element | null {
    const { content } = extractFrontmatter(markdown);
    let nodes: Node[] | null = parseMarkdown(content);

    if (nodes === null) {
        return null;
    }

    const firstParagraphIndex = nodes.findIndex(node => node.type === "p");
    const nodesToCompile = firstParagraphIndex !== -1 
        ? nodes.slice(0, firstParagraphIndex + 1)
        : nodes;
    
    const truncatedNodes = nodesToCompile.map((node, idx) => {
        if (node.type === "p" && idx === nodesToCompile.length - 1) {
            const plainText = extractPlainText(node.text);
            const words = plainText.split(/\s+/);
            if (words.length > 50) {
                const truncated = words.slice(0, 50).join(' ') + "...";
                return {
                    ...node,
                    text: [{ type: "text" as const, text: truncated }]
                };
            }
        }
        return node;
    });
    
    const convertedNodes: Node[] = truncatedNodes.map(node => {
        if (node.type === "table") {
            return { type: "subt" as const, input: "text" as const, text: [{ type: "text" as const, text: "<TABLE>" }] };
        }
        return node.type === "h1" ? { ...node, type: "h2" as const } : node;
    });

    return compileNodeArray(convertedNodes);
}

export function getFrontmatter(markdown: string): Frontmatter {
    const { frontmatter } = extractFrontmatter(markdown);
    return frontmatter;
}