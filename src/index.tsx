import React from 'react';
import ReactDOM from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { HomePage } from './pages/HomePage';
import { WorkPage } from './pages/WorkPage';
import { WorkPost } from './pages/WorkPost';
import { BlogPage } from './pages/BlogPage';
import { BlogPost } from './pages/BlogPost';
import { PageContainer } from './pages/PageContainer';
import { ErrorPage } from './ErrorPage';
import { CVPage } from './pages/CVPage';
import { CourseworkPage } from './pages/CourseworkPage';

const router = createHashRouter([{
  path: "/",
  element: <App />,
  errorElement: <ErrorPage />,
  children: [
    {
      path: "/",
      element: <HomePage />,
    },
    {
      path: "work",
      element: <PageContainer />,
      children: [
        {
          path: "/work",
          element: <WorkPage />,
        },
        {
          path: "/work/:id",
          element: <WorkPost />,
        },
      ]
    },
    {
      path: "blog",
      element: <PageContainer />,
      children: [
        {
          path: "/blog",
          element: <BlogPage />,
        },
        {
          path: "/blog/:id",
          element: <BlogPost />
        }
      ]
    },
    {
      path: "cv",
      element: <CVPage />,
    },
    {
      path: "coursework",
      element: <CourseworkPage />,
    }
  ]
}]);

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
