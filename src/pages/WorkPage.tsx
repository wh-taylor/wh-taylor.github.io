import { JSX, ReactNode, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { ContentSizedImage } from "../components/ContentSizedImage";
import { cv, cvImages } from "../generated/siteContent";
import "./WorkPage.css";

type SectionId = "research" | "projects" | "experience";
const savedSections = new Map<string, Record<SectionId, boolean>>();

interface WorkCardProps {
  title: string;
  dates: string;
  details: string[];
  bullets: string[];
  link?: string;
  titleLink?: string;
  image?: string;
  imageAlt?: string;
}

export function WorkCardTitle({ title, link }: { title: string; link?: string }): JSX.Element {
  if (!link) return <>{title}</>;

  return (
    <a className="work-card-title-link" href={link} target="_blank" rel="noopener noreferrer">
      {title}
    </a>
  );
}

function formatBullet(bullet: string): ReactNode {
  return bullet.split(/(\*\*.+?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function WorkLink({ link, title }: { link: string; title: string }): JSX.Element {
  const label = `Read more about ${title}`;
  const className = "read-more";

  if (link.startsWith("http://") || link.startsWith("https://")) {
    return (
      <a className={className} href={link} target="_blank" rel="noreferrer" aria-label={label}>
        READ MORE
      </a>
    );
  }

  return <Link className={className} to={link} state={{ fromList: "/work" }} aria-label={label}>READ MORE</Link>;
}

function WorkCard({
  title,
  dates,
  details,
  bullets,
  link,
  titleLink,
  image,
  imageAlt,
}: WorkCardProps): JSX.Element {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <article className={`work-card${link ? " work-card--linked" : ""}`}>
      <div className={`work-card-body${image ? " work-card-body--with-image" : ""}`}>
        <div className="work-card-content" ref={contentRef}>
          <div className="work-card-heading">
            <h3><WorkCardTitle title={title} link={titleLink} /></h3>
            <span className="work-card-date">{dates}</span>
          </div>
          {details.length > 0 && <p className="work-card-details">{details.join(" · ")}</p>}
          <ul>
            {bullets.map((bullet, index) => <li key={`${title}-${index}`}>{formatBullet(bullet)}</li>)}
          </ul>
        </div>
        {image && (
          <ContentSizedImage
            src={image}
            alt={imageAlt ?? `${title} image`}
            className="work-card-image"
            contentRef={contentRef}
            heightInset={link ? 0 : undefined}
            linkClassName={link ? undefined : "work-card-image-link--unlinked"}
          />
        )}
      </div>
      {link && (
        <div className="work-card-footer">
          <WorkLink link={link} title={title} />
        </div>
      )}
    </article>
  );
}

export function WorkPage(): JSX.Element {
  const { key } = useLocation();
  const [openSections, setOpenSections] = useState<Record<SectionId, boolean>>(
    () => savedSections.get(key) ?? { research: true, projects: true, experience: true },
  );
  useEffect(() => {
    savedSections.set(key, openSections);
  }, [key, openSections]);

  const saveSection = (id: SectionId, open: boolean) => {
    setOpenSections((current) => current[id] === open ? current : { ...current, [id]: open });
  };
  const sections = [
    { id: "research", label: "Research" },
    { id: "projects", label: "Projects" },
    { id: "experience", label: "Experience" },
  ];

  return (
    <main className="work-page">
      <div className="work-page-heading">
        <h1>Work</h1>
        <div className="work-toc" role="navigation" aria-label="Work sections">
          {sections.map(({ id, label }) => (
            <a
              href={`#${id}`}
              key={id}
              onClick={(event) => {
                event.preventDefault();
                const section = document.getElementById(id);
                if (section instanceof HTMLDetailsElement) section.open = true;
                const header = document.querySelector(".App-header");
                if (section && header) {
                  section.style.scrollMarginTop = `${Math.max(0, header.getBoundingClientRect().bottom) + 16}px`;
                }
                section?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      <details id="research" className="work-section" open={openSections.research} onToggle={(event) => saveSection("research", event.currentTarget.open)}>
        <summary><h2>Research</h2></summary>
        <div className="work-card-list">
          {cv.research.flatMap((group) => group.positions.map((position) => (
            <WorkCard
              key={`${group.institution}-${position.title}`}
              title={position.title}
              dates={position.dates}
              details={[group.institution, group.location, position.context ?? ""].filter(Boolean)}
              bullets={position.bullets}
              link={position.link}
              titleLink={position.title_link}
              image={position.image ? cvImages[position.image] : undefined}
              imageAlt={position.image_alt}
            />
          )))}
        </div>
      </details>

      <details id="projects" className="work-section" open={openSections.projects} onToggle={(event) => saveSection("projects", event.currentTarget.open)}>
        <summary><h2>Projects</h2></summary>
        <div className="work-card-list">
          {cv.projects.map((project) => (
            <WorkCard
              key={project.slug}
              title={project.name}
              dates={project.date}
              details={[project.tagline, project.language]}
              bullets={project.bullets}
              link={project.link}
              titleLink={project.title_link}
              image={project.image ? cvImages[project.image] : undefined}
              imageAlt={project.image_alt}
            />
          ))}
        </div>
      </details>

      <details id="experience" className="work-section" open={openSections.experience} onToggle={(event) => saveSection("experience", event.currentTarget.open)}>
        <summary><h2>Experience</h2></summary>
        <div className="work-card-list">
          {cv.experience.flatMap((group) => group.positions.map((position) => (
            <WorkCard
              key={`${group.institution}-${position.title}`}
              title={position.title}
              dates={position.dates}
              details={[group.institution, group.location]}
              bullets={position.bullets}
              link={position.link}
              titleLink={position.title_link}
              image={position.image ? cvImages[position.image] : undefined}
              imageAlt={position.image_alt}
            />
          )))}
        </div>
      </details>
    </main>
  );
}
