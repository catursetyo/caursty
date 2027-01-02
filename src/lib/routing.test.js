import { expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppShell } from '../App';
import Navbar from '../components/layout/Navbar';
import Resume from '../pages/Resume';
import { findPublishedPost, getPublishedPosts } from '../data/posts';
import { findPublishedProject, getPublishedProjects } from '../data/projects';
import { sectionFromHash } from '../data/sections';

function renderRoute(path) {
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [path] }, createElement(AppShell))
  );
}

function renderNavbar(path) {
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [path] }, createElement(Navbar))
  );
}

test('trailing slashes match their canonical routes instead of 404', () => {
  expect(renderRoute('/projects/')).toContain('projects');
  expect(renderRoute('/projects/')).not.toContain('Page not found.');
  expect(renderRoute('/resume/')).toContain('Resume is being updated.');
  expect(renderRoute('/blog/')).toContain('No posts published yet.');
  expect(renderRoute('/blog/')).not.toContain('Post not found.');
});

test('unknown routes render NotFound and internal nav highlights active nested routes', () => {
  expect(renderRoute('/does-not-exist')).toContain('Page not found.');
  expect(renderRoute('/blog/missing-slug')).toContain('Post not found.');
  expect(renderNavbar('/')).toBe('');
  const navHtml = renderNavbar('/blog/missing-slug');
  expect(navHtml).toContain('aria-current="page"');
  expect(navHtml).toContain('href="/#blog"');
  expect(renderNavbar('/PROJECTS')).toContain('aria-current="page"');
  expect(renderNavbar('/Blog/missing-slug')).toContain('aria-current="page"');
});

test('Resume guards against whitespace, unsafe schemes, and self-redirect loops', () => {
  const renderResume = (url) => renderToStaticMarkup(createElement(Resume, { url }));
  expect(renderResume('https://caursty.space/catur-setyo-ragil-cv.pdf')).toContain('Catur Setyo Ragil — Resume');
  expect(renderResume('/catur-setyo-ragil-cv.pdf')).toContain('href="/catur-setyo-ragil-cv.pdf"');
  expect(renderResume('   ')).toContain('Resume is being updated.');
  expect(renderResume('/resume')).toContain('Resume is being updated.');
  expect(renderResume('/resume/')).toContain('Resume is being updated.');
  expect(renderResume('//evil.example/cv.pdf')).toContain('Resume is being updated.');
  expect(renderResume('javascript:alert(1)')).toContain('Resume is being updated.');
});

test('sectionFromHash resolves valid sections and legacy #work alias', () => {
  expect(sectionFromHash('#about')).toBe('about');
  expect(sectionFromHash('#work')).toBe('projects');
  expect(sectionFromHash('#home')).toBeUndefined();
  expect(sectionFromHash('#unknown')).toBeUndefined();
  expect(sectionFromHash('')).toBeUndefined();
});

test('published post helpers exclude draft articles even when requested by slug', () => {
  const sample = [
    { slug: 'draft-note', title: 'Draft', published: false },
    { slug: 'live-note', title: 'Live', published: true },
  ];
  expect(getPublishedPosts(sample).map((post) => post.slug)).toEqual(['live-note']);
  expect(findPublishedPost('draft-note', sample)).toBeUndefined();
  expect(findPublishedPost('live-note', sample)?.title).toBe('Live');
});

test('project detail route handles missing slugs and filters unpublished entries', () => {
  expect(renderRoute('/projects/missing-project')).toContain('Project not found.');
  expect(renderNavbar('/projects/missing-project')).toContain('aria-current="page"');
  expect(renderNavbar('/projects/missing-project')).toContain('href="/#projects"');

  const sample = [
    { slug: 'wip', name: 'Draft', published: false },
    { slug: 'api-engine', name: 'API Engine', published: true },
  ];
  expect(getPublishedProjects(sample).map((item) => item.slug)).toEqual(['api-engine']);
  expect(findPublishedProject('wip', sample)).toBeUndefined();
  expect(findPublishedProject('api-engine', sample)?.name).toBe('API Engine');
});
