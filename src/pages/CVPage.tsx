import { JSX, ReactNode } from "react";
import { ReturnToListLink } from "../components/ReturnToListLink";
import { cv } from "../generated/siteContent";
import "./CVPage.css";

function richText(value: string): ReactNode {
  return value.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function label(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function Row({ left, right, italic = false }: { left: ReactNode; right: ReactNode; italic?: boolean }): JSX.Element {
  return <div className={`resume-row${italic ? " resume-row--italic" : ""}`}><div>{left}</div><div>{right}</div></div>;
}

function Bullets({ items }: { items: string[] }): JSX.Element {
  return <ul>{items.map((item, index) => <li key={index}>{richText(item)}</li>)}</ul>;
}

function Positions({ groups }: { groups: typeof cv.research | typeof cv.experience }): JSX.Element {
  return <>{groups.map((group, index) => (
    <div key={index} className="resume-group">
      <Row left={<strong>{group.institution}</strong>} right={group.location} />
      {group.positions.map((position, positionIndex) => (
        <div className="resume-entry" key={positionIndex}>
          <Row italic left={<>{position.title}{"context" in position && position.context && ` (${position.context})`}</>} right={position.dates} />
          <Bullets items={position.bullets} />
        </div>
      ))}
    </div>
  ))}</>;
}

export function CVPage(): JSX.Element {
  return (
    <main className="resume-page">
      <div className="resume-actions">
        <ReturnToListLink to="/" className="back-button">← HOME</ReturnToListLink>
        <a href={`${process.env.PUBLIC_URL}/generated/cv.pdf`} className="back-button" download>DOWNLOAD PDF</a>
      </div>
      <article className="resume-document" aria-label="Curriculum vitae">
        <header className="resume-header">
          <Row left={<h1>{cv.profile.name}</h1>} right={<>Email: {cv.profile.emails.map((email, index) => (
            <span key={email}>{index > 0 && " | "}<a href={`mailto:${email}`}>{email}</a></span>
          ))}</>} />
          <Row left={<a href={`https://linkedin.com/in/${cv.profile.linkedin}`}>LinkedIn: /in/{cv.profile.linkedin}</a>}
            right={<>GitHub: <a href={`https://github.com/${cv.profile.github}`}>@{cv.profile.github}</a></>} />
          {cv.profile.website && (
            <div>Website: <a href={cv.profile.website}>{cv.profile.website.replace(/^https?:\/\//i, "")}</a></div>
          )}
        </header>

        <section>
          <h2>Education</h2>
          {cv.education.map((entry, index) => (
            <div className="resume-group" key={index}>
              <Row left={<strong>{entry.institution}</strong>} right={entry.location} />
              <div className="resume-entry">
                <Row italic left={<>{entry.degree}{entry.gpa && ` (GPA: ${entry.gpa})`}</>} right={entry.dates} />
                <ul>
                  {entry.coursework && <li><strong>Relevant Coursework:</strong>{" "}
                    {Object.entries(entry.coursework).map(([category, courses], i) => (
                      <span key={category}>{i > 0 && ", "}(<em>{label(category)}</em>) {courses.map((course) => course.name).join(", ")}</span>
                    ))}
                  </li>}
                  {!!entry.research_interests?.length && <li><strong>Research Interests:</strong> {entry.research_interests.join(", ")}</li>}
                  {!!entry.activities?.length && <li><strong>Activities:</strong> {entry.activities.join(", ")}</li>}
                  {!!entry.directed_reading?.length && <li><strong>Directed Reading Program:</strong>{" "}
                    {entry.directed_reading.map((reading, i) => (
                      <span key={i}>{i > 0 && ", "}<em>{reading.title}</em> by {reading.author} ({reading.term})</span>
                    ))}
                  </li>}
                </ul>
              </div>
            </div>
          ))}
        </section>
        <section>
          <h2>Skills</h2>
          <ul className="resume-skills">
            {Object.entries(cv.skills).map(([category, skills]) => (
              <li key={category}><strong>{label(category)}:</strong> {skills.join(", ")}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Awards</h2>
          <ul>{cv.awards.map((award, index) => (
            <li key={index}><strong>{richText(award.title)}</strong>, {award.issuer}{award.description && <>, {richText(award.description)}</>} ({award.year})</li>
          ))}</ul>
        </section>
        <section><h2>Research</h2><Positions groups={cv.research} /></section>
        <section><h2>Experience</h2><Positions groups={cv.experience} /></section>
        <section>
          <h2>Projects</h2>
          {cv.projects.map((project, index) => (
            <div className="resume-group" key={index}>
              <Row left={<strong>{project.link && /^https?:\/\//i.test(project.link) ? <a href={project.link}>{project.name}</a> : project.name}</strong>} right={project.language} />
              <div className="resume-entry">
                <Row italic left={project.tagline} right={project.date} />
                <Bullets items={project.bullets} />
              </div>
            </div>
          ))}
        </section>
      </article>
    </main>
  );
}
