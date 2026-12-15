import { JSX } from 'react';
import { Button } from 'react-bootstrap';
import logo from './images/logo.svg';
import gitHubLogo from './images/githublogo.svg';
import linkedInLogo from './images/linkedinlogo.svg';
import name from './images/name.svg';
import { PageProps } from './App';
import './Header.css';
import { Link } from 'react-router';
import { cv } from './generated/siteContent';

export function Header({ route }: PageProps): JSX.Element {
  const homeActive = route === "/";
  const workActive = route.startsWith("/work");
  const blogActive = route.startsWith("/blog");

  return (
        <div className="App-header-div">
          <Link to="/">
            <img src={logo} className="App-logo" alt="logo" />
          </Link>
          <div className="App-header-text">
            <Link to="/">
              <img src={name} className="App-logo-name" alt="Hayden Taylor" />
            </Link>
            <p>Undergraduate Mathematician and Computer Scientist.</p>
          </div>
          <nav>
            <Link to="/">
              <Button className={homeActive ? "active" : "inactive"}>
                HOME
              </Button>
            </Link>
            <Link to="/work">
              <Button className={workActive ? "active" : "inactive"}>
                WORK
              </Button>
            </Link>
            <Link to="/blog">
              <Button
                className={blogActive ? "active" : "inactive"}>
                BLOG
              </Button>
            </Link>
          </nav>
          <div className="App-header-links">
            <a href={`https://github.com/${cv.profile.github}`} aria-label="GitHub">
              <img src={gitHubLogo} alt="GitHub Link" />
            </a>
            <a href={`https://www.linkedin.com/in/${cv.profile.linkedin}/`} aria-label="LinkedIn">
              <img src={linkedInLogo} alt="LinkedIn Link" />
            </a>
          </div>
        </div>
    );
}