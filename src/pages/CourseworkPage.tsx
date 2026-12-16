import { JSX } from "react";
import { ReturnToListLink } from "../components/ReturnToListLink";
import { cv } from "../generated/siteContent";
import "./CourseworkPage.css";

function formatLabel(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function CourseworkPage(): JSX.Element {
  return (
    <main className="App-body coursework-page">
      <ReturnToListLink to="/" className="back-button">← HOME</ReturnToListLink>
      <h1>Coursework</h1>
      {cv.education.map((entry) => (
        <section className="coursework-institution" key={entry.institution}>
          <h2>{entry.institution}</h2>
          {Object.entries(entry.coursework ?? {}).map(([level, courses]) => (
            <section className="coursework-section" key={level}>
              <h3>{formatLabel(level)}</h3>
              <ul className="coursework-list">
                {courses.map((course, index) => (
                  <li key={`${course.code}-${course.name}-${index}`}>
                    <span>{course.name}</span>
                    <span className="coursework-code">{course.code}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!!entry.directed_reading?.length && (
            <section className="coursework-section">
              <h3>Directed readings</h3>
              <div className="coursework-readings">
                {entry.directed_reading.map((reading) => (
                  <article className="coursework-reading" key={reading.title}>
                    <h4>{reading.title}</h4>
                    <p><span>{reading.author}</span><span>{reading.term}</span></p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </section>
      ))}
    </main>
  );
}
