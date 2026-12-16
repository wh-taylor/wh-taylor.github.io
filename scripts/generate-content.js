const fs = require("fs");
const path = require("path");
const yaml = require("js-yaml");

const root = path.resolve(__dirname, "..");
const cvPath = path.join(root, "content", "cv.yaml");
const homeMarkdownPath = path.join(root, "content", "main.md");
const postsDirectory = path.join(root, "content", "posts");
const workDirectory = path.join(root, "content", "work");
const imagesDirectory = path.join(root, "src", "images");
const outputDirectory = path.join(root, "src", "generated");
const outputPath = path.join(outputDirectory, "siteContent.ts");

function readYaml(filePath) {
  try {
    return yaml.load(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(`Could not parse ${path.relative(root, filePath)}: ${error.message}`);
  }
}

function readPost(filePath) {
  const markdown = fs.readFileSync(filePath, "utf8");
  const frontmatterMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const metadata = frontmatterMatch ? yaml.load(frontmatterMatch[1]) || {} : {};
  const body = frontmatterMatch ? markdown.slice(frontmatterMatch[0].length) : markdown;
  const titleMatch = body.match(/^#\s+(.+)$/m);
  const title = titleMatch
    ? titleMatch[1].replace(/\\([\\`*_{}\[\]()#+.!-])/g, "$1")
    : path.basename(filePath, ".md");

  if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) {
    throw new Error(`Invalid frontmatter in ${path.relative(root, filePath)}`);
  }

  return {
    slug: path.basename(filePath, ".md"),
    title,
    date: typeof metadata.date === "string" ? metadata.date : "",
    tags: Array.isArray(metadata.tags) ? metadata.tags.map(String) : [],
    markdown,
  };
}

function validateWorkLinks(cv, workPosts) {
  const entries = [
    ...cv.research.flatMap((group) => group.positions),
    ...cv.experience.flatMap((group) => group.positions),
    ...cv.projects,
  ];
  const workSlugs = new Set(workPosts.map((post) => post.slug));

  for (const entry of entries) {
    if (entry.title_link !== undefined) {
      throw new Error(`Replace title_link with link for "${entry.title || entry.name}".`);
    }
    if (entry.link === undefined) continue;
    if (typeof entry.link !== "string" || !entry.link) {
      throw new Error(`Work link for "${entry.title || entry.name}" must be a non-empty string.`);
    }
    if (/^https?:\/\//i.test(entry.link)) continue;
    if (!entry.link.startsWith("/work/")) {
      throw new Error(`Work link for "${entry.title || entry.name}" must point to /work/<slug> or an HTTP(S) URL.`);
    }

    const slug = entry.link.slice("/work/".length);
    if (!workSlugs.has(slug)) {
      throw new Error(`Work link for "${entry.title || entry.name}" has no matching content/work/${slug}.md file.`);
    }
  }
}

function validateImagePath(image, description) {
  const imagePathParts = typeof image === "string" ? image.split("/") : [];
  if (
    typeof image !== "string" ||
    image.startsWith("/") ||
    /^[A-Za-z]:/.test(image) ||
    image.includes("\\") ||
    imagePathParts.some((part) => part === "" || part === "." || part === "..") ||
    !/\.(avif|gif|jpe?g|png|svg|webp)$/i.test(image)
  ) {
    throw new Error(`${description} must be a supported relative image path inside src/images/.`);
  }

  const imagePath = path.resolve(imagesDirectory, ...imagePathParts);
  const relativeImagePath = path.relative(imagesDirectory, imagePath);
  if (
    relativeImagePath === ".." ||
    relativeImagePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeImagePath)
  ) {
    throw new Error(`${description} must be inside src/images/.`);
  }
  if (!fs.existsSync(imagePath) || !fs.statSync(imagePath).isFile()) {
    throw new Error(`${description} was not found at src/images/${image}.`);
  }
}

function collectCvImages(cv) {
  const entries = [
    ...cv.research.flatMap((group) => group.positions),
    ...cv.experience.flatMap((group) => group.positions),
    ...cv.projects,
    ...cv.awards,
  ];
  const images = new Set();

  for (const entry of entries) {
    if (entry.image === undefined) continue;
    const name = entry.title || entry.name;
    validateImagePath(entry.image, `Image for "${name}"`);
    if (entry.image_alt !== undefined && typeof entry.image_alt !== "string") {
      throw new Error(`Image alt text for "${name}" must be a string.`);
    }
    images.add(entry.image);
  }

  return [...images].sort();
}

function collectMarkdownImages(markdownFiles) {
  const images = new Set();
  const imagePattern = /^!\[[^\]]*\]\(([^)\r\n]+)\)$/gm;

  for (const { filePath, markdown } of markdownFiles) {
    let match;
    while ((match = imagePattern.exec(markdown)) !== null) {
      const image = match[1];
      validateImagePath(image, `Image "${image}" in ${path.relative(root, filePath)}`);
      images.add(image);
    }
  }

  return [...images].sort();
}

function generate() {
  if (!fs.existsSync(cvPath)) {
    throw new Error("content/cv.yaml was not found.");
  }
  if (!fs.existsSync(homeMarkdownPath)) {
    throw new Error("content/main.md was not found.");
  }
  if (!fs.existsSync(postsDirectory)) {
    throw new Error("content/posts was not found.");
  }
  if (!fs.existsSync(workDirectory)) {
    throw new Error("content/work was not found.");
  }

  const cv = readYaml(cvPath);
  if (typeof cv !== "object" || cv === null || !cv.profile || !Array.isArray(cv.education)) {
    throw new Error("cv.yaml must define a profile and an education list.");
  }

  const readPosts = (directory) => fs.readdirSync(directory)
    .filter((file) => file.endsWith(".md"))
    .sort()
    .map((file) => readPost(path.join(directory, file)));
  const posts = readPosts(postsDirectory);
  const workPosts = readPosts(workDirectory);
  const homeMarkdown = fs.readFileSync(homeMarkdownPath, "utf8");
  const cvImageFiles = collectCvImages(cv);
  const markdownImageFiles = collectMarkdownImages([
    { filePath: homeMarkdownPath, markdown: homeMarkdown },
    ...posts.map((post) => ({
      filePath: path.join(postsDirectory, `${post.slug}.md`),
      markdown: post.markdown,
    })),
    ...workPosts.map((post) => ({
      filePath: path.join(workDirectory, `${post.slug}.md`),
      markdown: post.markdown,
    })),
  ]);
  const imageFiles = [...new Set([...cvImageFiles, ...markdownImageFiles])].sort();

  validateWorkLinks(cv, workPosts);
  posts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  workPosts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  fs.mkdirSync(outputDirectory, { recursive: true });
  const imageImports = imageFiles
    .map((image, index) => `import siteImage${index} from ${JSON.stringify(`../images/${image}`)};\n`)
    .join("");
  const imageIndexes = new Map(imageFiles.map((image, index) => [image, index]));
  const cvImageEntries = cvImageFiles
    .map((image) => `  ${JSON.stringify(image)}: siteImage${imageIndexes.get(image)},`)
    .join("\n");
  const markdownImageEntries = markdownImageFiles
    .map((image) => `  ${JSON.stringify(image)}: siteImage${imageIndexes.get(image)},`)
    .join("\n");
  fs.writeFileSync(
    outputPath,
    `// Generated by scripts/generate-content.js. Do not edit by hand.\n` +
      `import type { BlogPostData, CVData, WorkPostData } from "../types/content";\n` +
      imageImports +
      `\n` +
      `export const cv: CVData = ${JSON.stringify(cv, null, 2)};\n\n` +
      `export const cvImages: Record<string, string> = {\n${cvImageEntries}\n};\n\n` +
      `export const markdownImages: Record<string, string> = {\n${markdownImageEntries}\n};\n\n` +
      `export const homeMarkdown: string = ${JSON.stringify(homeMarkdown)};\n\n` +
      `export const blogPosts: BlogPostData[] = ${JSON.stringify(posts, null, 2)};\n\n` +
      `export const workPosts: WorkPostData[] = ${JSON.stringify(workPosts, null, 2)};\n`,
  );
}

try {
  generate();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
