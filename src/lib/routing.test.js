import { expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppShell } from '../App';
import { findPublishedPost, getPublishedPosts } from '../data/posts';
import { sectionFromHash } from '../data/sections';

function renderRoute(path) {
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [path] }, createElement(AppShell))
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
  const blogPostHtml = renderRoute('/blog/missing-slug');
  expect(blogPostHtml).toContain('Post not found.');
  expect(blogPostHtml).toContain('aria-current="page"');
  expect(blogPostHtml).toContain('href="/#blog"');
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
