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

      <section id="education" className="cv-section">
        <h2>Education</h2>
        {cv.education.map((entry) => (
          <article className="cv-entry" key={entry.institution}>
            <h3 className="cv-entry-title">{entry.institution}</h3>
            <p className="cv-education-meta">
              {entry.location} · {entry.degree}
              {entry.gpa && ` · GPA: ${entry.gpa}`}
              {" · "}
              <span className="cv-date">{entry.dates}</span>
            </p>
            {entry.coursework && (
              <details>
                <summary>Coursework</summary>
                <div className="cv-coursework-groups">
                  {Object.entries(entry.coursework).map(([level, courses]) => (
                    <div className="cv-coursework-group" key={level}>
                      <h4 className="cv-list-label">{formatLabel(level)}</h4>
                      <ChipList items={courses} />
                    </div>
                  ))}
                </div>
              </details>
            )}
            {entry.research_interests && (
              <details className="cv-list-block" open>
                <summary>Research interests</summary>
                <ChipList items={entry.research_interests} />
              </details>
            )}
            {entry.activities && entry.activities.length > 0 && (
              <details className="cv-list-block" open>
                <summary>Activities</summary>
                <ChipList items={entry.activities} />
              </details>
            )}
            {entry.directed_reading && entry.directed_reading.length > 0 && (
              <details>
                <summary>Directed readings</summary>
                <div className="cv-reading-list">
                  {entry.directed_reading.map((reading) => (
                    <article className="cv-reading-card" key={reading.title}>
                      <h4>{reading.title}</h4>
                      <p><span>{reading.author}</span><span>{reading.term}</span></p>
                    </article>
                  ))}
                </div>
              </details>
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

      <Link to="/cv" className="cv-link">VIEW CV</Link>

      <footer className="cv-footer">
        <span>Maintained by Hayden Taylor</span>
      </footer>
    </main>
  );
}
