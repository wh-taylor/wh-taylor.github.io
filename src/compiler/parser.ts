export type Text =
    | { type: "text", text: string }
    | { type: "link", text: Text[], src: string }
    | { type: "mathline", text: string }
    | { type: "citation", number: string }
    | { type: "codeline", text: string }
    | { type: "it", text: string }
    | { type: "bb", text: string }
    | { type: "itbb", text: string };

export type TableAlignment = "left" | "center" | "right" | null;

export type Node =
    | { type: "h1", input: "text", text: Text[] }
    | { type: "h2", input: "text", text: Text[] }
    | { type: "h3", input: "text", text: Text[] }
    | { type: "h4", input: "text", text: Text[] }
    | { type: "h5", input: "text", text: Text[] }
    | { type: "h6", input: "text", text: Text[] }
    | { type: "subt", input: "text", text: Text[] }
    | { type: "p", input: "text", text: Text[] }
    | { type: "mathblock", input: "string", text: string }
    | { type: "codeblock", input: "string", lang: string | null, text: string }
    | { type: "list", input: "list", ordered: boolean, start: number, items: Text[][] }
    | { type: "table", input: "table", header: Text[][], alignments: TableAlignment[], rows: Text[][][] }
    | { type: "bibliography", input: "bibliography", title: string, entries: { number: string, text: Text[] }[] }
    | { type: "img", input: "string", text: string, src: string };

function minimum(numbers: number[]): number {
    let min = Number.MAX_VALUE;

    for (let n of numbers) {
        if (n < min && n !== -1) {
            min = n;
        }
    }

    if (min === Number.MAX_VALUE) return -1;
    return min;
}

function parseText(text: string): Text[] | null {
    let backtick = text.indexOf("`");
    let dollar = text.indexOf("$");
    let star = text.indexOf("*");
    let leftbr = text.indexOf("[");
    let doublestar = text.indexOf("**");
    let triplestar = text.indexOf("***");
    let min = minimum([backtick, dollar, star, leftbr, doublestar, triplestar]);

    if (min === -1) {
        return [{ type: "text", text }];
    } else if (text[min - 1] === "\\") {
        let rest = text.slice(min + 1);
        let restText = parseText(rest);
        if (restText === null) return null;
        let thisText: Text[] = [
            { type: "text", text: text.slice(0, min - 1) + text[min] }
        ];
        return thisText.concat(restText);
    } else if (min === leftbr) {
        let rest = text.slice(leftbr + 1);
        const citationMatch = rest.match(/^\^(\d+)\]/);
        if (citationMatch) {
            let restText = parseText(rest.slice(citationMatch[0].length));
            if (restText === null) return null;
            return [
                { type: "text", text: text.slice(0, leftbr) },
                { type: "citation", number: citationMatch[1] },
                ...restText,
            ];
        }
        let rightbr = rest.indexOf("]");
        if (rest[rightbr + 1] !== "(") return null;
        let rest2 = rest.slice(rightbr + 2);
        let rightpa = rest2.indexOf(")");
        let rest3 = rest2.slice(rightpa + 1);
        let restText = parseText(rest3);
        if (restText === null) return null;
        let textLabel = parseText(text.slice(leftbr + 1, leftbr + rightbr + 1));
        if (textLabel === null) return null;
        let thisText: Text[] = [
            { type: "text", text: text.slice(0, leftbr) },
            { type: "link", text: textLabel, src: text.slice(leftbr + rightbr + 3, leftbr + rightbr + rightpa + 3) },
        ]
        return thisText.concat(restText);
    } else if (min === backtick) {
        const fence = text.slice(backtick).match(/^`+/)![0];
        const afterFence = backtick + fence.length;
        let closeIndex = -1;
        for (const run of text.slice(afterFence).matchAll(/`+/g)) {
            if (run[0].length === fence.length) {
                closeIndex = afterFence + run.index!;
                break;
            }
        }
        if (closeIndex === -1) {
            let restText = parseText(text.slice(afterFence));
            if (restText === null) return null;
            return [{ type: "text", text: text.slice(0, afterFence) }, ...restText];
        }
        let code = text.slice(afterFence, closeIndex);
        if (code.length > 2 && code.startsWith(" ") && code.endsWith(" ") && code.trim() !== "") {
            code = code.slice(1, -1);
        }
        let restText = parseText(text.slice(closeIndex + fence.length));
        if (restText === null) return null;
        return [
            { type: "text", text: text.slice(0, backtick) },
            { type: "codeline", text: code },
            ...restText,
        ];
    } else if (min === dollar) {
        let rest = text.slice(dollar + 1);
        let dollar2 = rest.indexOf("$");
        let rest2 = rest.slice(dollar2 + 1);
        let restText = parseText(rest2);
        if (restText === null) return null;
        let thisText: Text[] = [
            { type: "text", text: text.slice(0, dollar) },
            { type: "mathline", text: text.slice(dollar + 1, dollar + dollar2 + 1) }
        ];
        return thisText.concat(restText);
    } else if (min === triplestar) {
        let rest = text.slice(triplestar + 3);
        let triplestar2 = rest.indexOf("***");
        let rest2 = rest.slice(triplestar2 + 3);
        let restText = parseText(rest2);
        if (restText === null) return null;
        let thisText: Text[] = [
            { type: "text", text: text.slice(0, triplestar) },
            { type: "itbb", text: text.slice(triplestar + 3, triplestar + triplestar2 + 3) }
        ];
        return thisText.concat(restText);
    } else if (min === doublestar) {
        let rest = text.slice(doublestar + 2);
        let doublestar2 = rest.indexOf("**");
        let rest2 = rest.slice(doublestar2 + 2);
        let restText = parseText(rest2);
        if (restText === null) return null;
        let thisText: Text[] = [
            { type: "text", text: text.slice(0, doublestar) },
            { type: "bb", text: text.slice(doublestar + 2, doublestar + doublestar2 + 2) }
        ];
        return thisText.concat(restText);
    } else if (min === star) {
        let rest = text.slice(star + 1);
        let star2 = rest.indexOf("*");
        let rest2 = rest.slice(star2 + 1);
        let restText = parseText(rest2);
        if (restText === null) return null;
        let thisText: Text[] = [
            { type: "text", text: text.slice(0, star) },
            { type: "it", text: text.slice(star + 1, star + star2 + 1) }
        ];
        return thisText.concat(restText);
    }

    return null;
}

function splitTableRow(line: string): string[] | null {
    const trimmed = line.trim();
    if (!trimmed.includes("|")) return null;

    let row = trimmed;
    if (row.startsWith("|")) row = row.slice(1);
    if (row.endsWith("|") && row[row.length - 2] !== "\\") row = row.slice(0, -1);

    const cells: string[] = [];
    let cell = "";
    for (let index = 0; index < row.length; index += 1) {
        const character = row[index];
        if (character === "|" && row[index - 1] !== "\\") {
            cells.push(cell.trim());
            cell = "";
        } else if (character === "|" && row[index - 1] === "\\") {
            cell = cell.slice(0, -1) + "|";
        } else {
            cell += character;
        }
    }
    cells.push(cell.trim());
    return cells;
}

function parseTableAlignmentRow(line: string): TableAlignment[] | null {
    const cells = splitTableRow(line);
    if (cells === null || cells.length === 0 || !cells.every((cell) => /^:?-{3,}:?$/.test(cell))) {
        return null;
    }

    return cells.map((cell) => {
        const startsWithColon = cell.startsWith(":");
        const endsWithColon = cell.endsWith(":");
        if (startsWithColon && endsWithColon) return "center";
        if (startsWithColon) return "left";
        if (endsWithColon) return "right";
        return null;
    });
}

function parseListMarker(line: string): { ordered: boolean, start: number, indent: number, content: string } | null {
    const match = line.match(/^( {0,3})(?:([-+*])|(\d+)[.)])\s+(.+)$/);
    if (!match) return null;

    return {
        ordered: match[3] !== undefined,
        start: match[3] === undefined ? 1 : Number(match[3]),
        indent: match[1].length,
        content: match[4],
    };
}

export function parseMarkdown(markdown: string): Node[] | null {
    markdown += "\n";
    let i = 0;
    let nodes: Node[] = [];

    const finishUntil = (until: string): string | null => {
        let j = markdown.slice(i).indexOf(until);
        if (j === -1) return null;
        let iOld = i;
        i += j + until.length;
        let text = markdown.slice(iOld, iOld+j);
        return text;
    };

    const finishLine = (): Text[] | null => {
        let text = finishUntil("\n");
        if (text === null) return null;
        return parseText(text);
    };

    const check = (feed: string, test: string): boolean => {
        let bool = feed.startsWith(test);
        if (bool) {
            i += test.length;
        }
        return bool;
    };

    while (i < markdown.length) {
        let feedLength = 6;
        let feed = markdown.slice(i, i+feedLength);
        const lineEnd = markdown.indexOf("\n", i);
        const currentLine = markdown.slice(i, lineEnd === -1 ? markdown.length : lineEnd);
        const headerCells = splitTableRow(currentLine);
        const separatorEnd = markdown.indexOf("\n", lineEnd + 1);
        const separatorLine = markdown.slice(lineEnd + 1, separatorEnd === -1 ? markdown.length : separatorEnd);
        const alignments = headerCells === null ? null : parseTableAlignmentRow(separatorLine);
        const bibliographyHeading = currentLine.match(/^##\s+(Bibliography|References)\s*$/i);
        const listMarker = parseListMarker(currentLine);

        if (
            headerCells !== null &&
            alignments !== null &&
            alignments.length === headerCells.length
        ) {
            const parseCells = (cells: string[]): Text[][] | null => {
                const parsedCells: Text[][] = [];
                for (const cell of cells) {
                    const parsedCell = parseText(cell);
                    if (parsedCell === null) return null;
                    parsedCells.push(parsedCell);
                }
                return parsedCells;
            };

            const header = parseCells(headerCells);
            if (header === null) return null;

            const rows: Text[][][] = [];
            i = separatorEnd + 1;
            while (i < markdown.length) {
                const rowEnd = markdown.indexOf("\n", i);
                const rowLine = markdown.slice(i, rowEnd === -1 ? markdown.length : rowEnd);
                const cells = splitTableRow(rowLine);
                if (!rowLine.trim() || cells === null || cells.length !== headerCells.length) break;

                const row = parseCells(cells);
                if (row === null) return null;
                rows.push(row);
                i = rowEnd + 1;
            }

            const nextLineEnd = markdown.indexOf("\n", i);
            if (i < markdown.length && nextLineEnd === i) i += 1;
            nodes.push({ type: "table", input: "table", header, alignments, rows });
        } else if (bibliographyHeading) {
            const entries: { number: string, text: Text[] }[] = [];
            i = lineEnd + 1;
            if (markdown[i] === "\n") i += 1;

            while (i < markdown.length) {
                const entryEnd = markdown.indexOf("\n", i);
                const entryLine = markdown.slice(i, entryEnd === -1 ? markdown.length : entryEnd);
                const entryMatch = entryLine.match(/^\s*\[\^(\d+)\]:\s+(.+)$/)
                    ?? entryLine.match(/^\s*(\d+)\.\s+(.+)$/);
                if (!entryMatch) break;

                const text = parseText(entryMatch[2]);
                if (text === null) return null;
                entries.push({ number: entryMatch[1], text });
                i = entryEnd + 1;
            }

            const nextLineEnd = markdown.indexOf("\n", i);
            if (i < markdown.length && nextLineEnd === i) i += 1;
            nodes.push({
                type: "bibliography",
                input: "bibliography",
                title: bibliographyHeading[1],
                entries,
            });
        } else if (listMarker) {
            const items: Text[][] = [];
            const start = listMarker.start;
            let listEnd = i;
            while (listEnd < markdown.length) {
                const itemEnd = markdown.indexOf("\n", listEnd);
                const itemLine = markdown.slice(listEnd, itemEnd === -1 ? markdown.length : itemEnd);
                const marker = parseListMarker(itemLine);
                if (
                    marker === null ||
                    marker.ordered !== listMarker.ordered ||
                    marker.indent !== listMarker.indent
                ) {
                    break;
                }

                const text = parseText(marker.content);
                if (text === null) return null;
                items.push(text);
                listEnd = itemEnd + 1;
            }

            i = listEnd;
            const nextLineEnd = markdown.indexOf("\n", i);
            if (i < markdown.length && nextLineEnd === i) i += 1;
            nodes.push({
                type: "list",
                input: "list",
                ordered: listMarker.ordered,
                start,
                items,
            });
        } else if (feed.startsWith("\n")) {
            i += 1;
        } else if (check(feed, "######")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "h6", input: "text", text });
        } else if (check(feed, "#####")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "h5", input: "text", text });
        } else if (check(feed, "####")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "h4", input: "text", text });
        } else if (check(feed, "###")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "h3", input: "text", text });
        } else if (check(feed, "##")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "h2", input: "text", text });
        } else if (check(feed, "#")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "h1", input: "text", text });
        } else if (check(feed, "::")) {
            let text = finishLine();
            if (text === null) return null;
            nodes.push({ type: "subt", input: "text", text });
        } else if (check(feed, "![")) {
            let altText = finishUntil("]");
            if (altText === null) return null;
            if (markdown[i] !== "(") return null;
            i += 1;
            let src = finishUntil(")");
            if (src === null) return null;
            nodes.push({ type: "img", input: "string", text: altText, src });
        } else if (check(feed, "$$")) {
            let text = finishUntil("$$");
            if (text === null) return null;
            nodes.push({ type: "mathblock", input: "string", text });
        } else if (check(feed, "```")) {
            let lang = finishUntil("\n");
            let text = finishUntil("\n```");
            if (text === null) return null;
            nodes.push({ type: "codeblock", input: "string", lang, text });
        } else if (check(feed, " ")) {
            // skip whitespace
        } else {
            const lines = [currentLine.trim()];
            i = lineEnd + 1;
            while (i < markdown.length) {
                const nextEnd = markdown.indexOf("\n", i);
                const nextLine = markdown.slice(i, nextEnd);
                const trimmed = nextLine.trim();
                if (!trimmed) break;

                const nextCells = splitTableRow(nextLine);
                const followingEnd = markdown.indexOf("\n", nextEnd + 1);
                const followingLine = markdown.slice(nextEnd + 1, followingEnd);
                const nextAlignments = nextCells === null ? null : parseTableAlignmentRow(followingLine);
                if (
                    /^(?:#|::|!\[|\$\$|```)/.test(nextLine.trimStart()) ||
                    parseListMarker(nextLine) !== null ||
                    (nextCells !== null && nextAlignments !== null && nextCells.length === nextAlignments.length)
                ) break;

                lines.push(trimmed);
                i = nextEnd + 1;
            }
            let text = parseText(lines.join(" "));
            if (text === null) return null;
            nodes.push({ type: "p", input: "text", text })
        }
    }

    return nodes;
}