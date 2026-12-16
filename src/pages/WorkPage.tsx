import { JSX, ReactNode, useRef } from "react";
import { CardLink } from "../components/CardLink";
import { ContentSizedImage } from "../components/ContentSizedImage";
import { cv, cvImages } from "../generated/siteContent";
import "./WorkPage.css";

interface WorkCardProps {
  title: string;
  dates: string;
  details: string[];
  bullets: string[];
  link?: string;
  image?: string;
  imageAlt?: string;
}

function formatBullet(bullet: string): ReactNode {
  return bullet.split(/(\*\*.+?\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function WorkCard({
  title,
  dates,
  details,
  bullets,
  link,
  image,
  imageAlt,
}: WorkCardProps): JSX.Element {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <article className={`work-card${link ? " card-clickable" : ""}`}>
      <div className={`work-card-body${image ? " work-card-body--with-image" : ""}`}>
        <div className="work-card-content" ref={contentRef}>
          <div className="work-card-heading">
            <h3>{title}</h3>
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
          />
        )}
      </div>
      {link && <CardLink to={link} label={title} fromList="/work" />}
    </article>
  );
}

export function WorkPage(): JSX.Element {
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

      <section id="research" className="work-section">
        <h2>Research</h2>
        <div className="work-card-list">
          {cv.research.flatMap((group) => group.positions.map((position) => (
            <WorkCard
              key={`${group.institution}-${position.title}`}
              title={position.title}
              dates={position.dates}
              details={[group.institution, group.location, position.context ?? ""].filter(Boolean)}
              bullets={position.bullets}
              link={position.link}
              image={position.image ? cvImages[position.image] : undefined}
              imageAlt={position.image_alt}
            />
          )))}
        </div>
      </section>

      <section id="projects" className="work-section">
        <h2>Projects</h2>
        <div className="work-card-list">
          {cv.projects.map((project) => (
            <WorkCard
              key={project.slug}
              title={project.name}
              dates={project.date}
              details={[project.tagline, project.language]}
              bullets={project.bullets}
              link={project.link}
              image={project.image ? cvImages[project.image] : undefined}
              imageAlt={project.image_alt}
            />
          ))}
        </div>
      </section>

      <section id="experience" className="work-section">
        <h2>Experience</h2>
        <div className="work-card-list">
          {cv.experience.flatMap((group) => group.positions.map((position) => (
            <WorkCard
              key={`${group.institution}-${position.title}`}
              title={position.title}
              dates={position.dates}
              details={[group.institution, group.location]}
              bullets={position.bullets}
              link={position.link}
              image={position.image ? cvImages[position.image] : undefined}
              imageAlt={position.image_alt}
            />
          )))}
        </div>
      </section>
    </main>
  );
}
