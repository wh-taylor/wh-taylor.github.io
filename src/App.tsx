import React, { JSX } from 'react';
import { useLocation } from 'react-router';
import { Outlet, ScrollRestoration } from 'react-router';
import { Header } from './Header';
import './App.css';
import './Header.css';
import { MathJaxContext } from 'better-react-mathjax';

export interface PageProps {
  route: string;
}

function App(): JSX.Element {
  const route = useLocation().pathname;
  const headerClassName = route === "/" ? "App-header App-header--home" : "App-header";

  return (
    <MathJaxContext>
      <div className="App">
        <header className={headerClassName}>
          <Header route={route} />
        </header>
        <Outlet />
        <ScrollRestoration />
      </div>
    </MathJaxContext>
  );
}

export default App;
