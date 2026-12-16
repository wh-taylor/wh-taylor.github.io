import { JSX, useRef } from "react";
import { Link } from "react-router";
import { compileMarkdown } from "../compiler/compiler";
import { ContentSizedImage } from "../components/ContentSizedImage";
import banner from "../images/banner.jpeg";
import { cv, cvImages, homeMarkdown } from "../generated/siteContent";
import "./HomePage.css";

function formatLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function ChipList({ items }: { items: string[] }): JSX.Element {
  return (
    <ul className="cv-chip-list">
      {items.map((item, index) => <li className="cv-chip" key={`${item}-${index}`}>{item}</li>)}
    </ul>
  );
}

interface FeaturedWork {
  title: string;
  link: string;
  bullets: string[];
  image?: string;
  imageAlt?: string;
}

function FeaturedWorkCard({ entry }: { entry: FeaturedWork }): JSX.Element {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <article className="cv-featured-card">
      <div className="cv-featured-content" ref={contentRef}>
        <h3>
          {/^https?:\/\//.test(entry.link) ? (
            <a href={entry.link} target="_blank" rel="noopener noreferrer">{entry.title}</a>
          ) : (
            <Link to={entry.link} state={{ fromList: "/" }}>{entry.title}</Link>
          )}
        </h3>
        {compileMarkdown(entry.bullets.slice(0, 2).map((bullet) => `- ${bullet}`).join("\n"))}
      </div>
      {entry.image && (
        <ContentSizedImage
          src={cvImages[entry.image]}
          alt={entry.imageAlt ?? `${entry.title} image`}
          className="cv-featured-image"
          contentRef={contentRef}
          maxWidth={160}
        />
      )}
    </article>
  );
}

function AwardCard({ award }: { award: typeof cv.awards[number] }): JSX.Element {
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <li className="cv-award-card">
      <div className="cv-award-content" ref={contentRef}>
        <strong>{award.title}</strong>
        <span className="cv-award-meta">{award.issuer} · {award.year}</span>
        {award.description && (
          <p className="cv-award-description">{award.description.replace(/\*/g, "")}</p>
        )}
      </div>
      {award.image && (
        <ContentSizedImage
          src={cvImages[award.image]}
          alt={award.image_alt ?? `${award.title} image`}
          className="cv-award-image"
          contentRef={contentRef}
          maxWidth={160}
        />
      )}
    </li>
  );
}

export function HomePage(): JSX.Element {
  const universityEmail = cv.profile.emails.find((email) => email.endsWith(".edu"));
  const researchInterests = Array.from(new Set(cv.education.flatMap((entry) => entry.research_interests ?? [])));
  const featuredWork = [
    ...cv.research.flatMap((group) => group.positions.flatMap((position) => {
      const link = position.link ?? position.title_link;
      return link ? [{
        title: position.title,
        link,
        bullets: position.bullets,
        image: position.image,
        imageAlt: position.image_alt,
      }] : [];
    })),
    ...cv.projects.flatMap((project) => {
      const link = project.link ?? project.title_link;
      return link ? [{
        title: project.name,
        link,
        bullets: project.bullets,
        image: project.image,
        imageAlt: project.image_alt,
      }] : [];
    }),
  ].slice(0, 3);

  return (
    <main className="App-body cv-page">
      <section className="cv-banner" aria-labelledby="profile-name">
        <img
          className="cv-banner-photo"
          src={banner}
          alt="Hayden Taylor presenting a poster on knot recognition via machine learning"
        />
        <div className="cv-banner-shade" aria-hidden="true" />
        <div className="cv-banner-content">
          <div className="cv-banner-heading">
            <h1 id="profile-name">{cv.profile.name}</h1>
            {universityEmail && (
              <a className="cv-banner-email" href={`mailto:${universityEmail}`}>
                {universityEmail}
              </a>
            )}
          </div>
          <p className="cv-banner-university">{cv.education[0].institution}</p>
          <p className="subtitle">{cv.education[0].degree}</p>
        </div>
      </section>

      {homeMarkdown.trim() && (
        <section className="cv-about">
          {compileMarkdown(homeMarkdown)}
        </section>
      )}

      {researchInterests.length > 0 && (
        <section id="research-interests" className="cv-section">
          <h2>Research interests</h2>
          <ChipList items={researchInterests} />
        </section>
      )}

      <section id="featured-work" className="cv-section">
        <h2>Work</h2>
        <div className="cv-featured-work">
          {featuredWork.map((entry) => (
            <FeaturedWorkCard entry={entry} key={`${entry.title}-${entry.link}`} />
          ))}
        </div>
        <Link to="/work" className="cv-link">VIEW ALL WORK</Link>
      </section>

      <section id="education" className="cv-section">
        <h2>Education</h2>
        {cv.education.map((entry) => (
          <article className="cv-entry" key={entry.institution}>
            <div className="cv-entry-heading">
              <h3 className="cv-entry-title">{entry.institution}</h3>
              <span className="cv-date">{entry.dates}</span>
            </div>
            <p className="cv-education-meta">
              {entry.location} · {entry.degree}
              {entry.gpa && ` · GPA: ${entry.gpa}`}
            </p>
            {entry.coursework && Object.values(entry.coursework).some((courses) => courses.length > 0) && (
              <div className="cv-list-block">
                <h4 className="cv-list-label">Coursework</h4>
                <ChipList items={Object.values(entry.coursework).flat().slice(0, 4).map((course) => course.name)} />
              </div>
            )}
            {entry.activities && entry.activities.length > 0 && (
              <div className="cv-list-block">
                <h4 className="cv-list-label">Activities</h4>
                <ChipList items={entry.activities} />
              </div>
            )}
            {(entry.coursework || entry.directed_reading?.length) && (
              <Link to="/coursework" state={{ fromList: "/" }} className="cv-coursework-link">VIEW COURSEWORK</Link>
            )}
          </article>
        ))}
      </section>

      <section id="skills" className="cv-section">
        <h2>Skills</h2>
        <div className="cv-skill-groups">
          {Object.entries(cv.skills).map(([category, skills]) => (
            <div className="cv-skill-group" key={category}>
              <h3 className="cv-list-label">{formatLabel(category)}</h3>
              <ChipList items={skills} />
            </div>
          ))}
        </div>
      </section>

      <section id="awards" className="cv-section">
        <h2>Awards</h2>
        <ul className="cv-awards">
          {cv.awards.map((award) => (
            <AwardCard award={award} key={award.title} />
          ))}
        </ul>
      </section>

      <Link to="/cv" state={{ fromList: "/" }} className="cv-link">VIEW CV</Link>

      <footer className="cv-footer">
        <span>Maintained by Hayden Taylor</span>
      </footer>
    </main>
  );
}
