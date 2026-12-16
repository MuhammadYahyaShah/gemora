import React, { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
  jsonLd?: Record<string, unknown> | null;
}

const DEFAULT_TITLE = 'GEMORA — Peshawar Natural Gemstone & 925 Silver Vault';
const DEFAULT_DESC =
  'Curated unheated Swat emeralds, Jegdalek rubies, Skardu aquamarines, and bespoke 925 sterling silver rings sourced directly from Peshawar.';
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1200&q=85';

function toAbsoluteUrl(rawUrl?: string): string {
  if (!rawUrl) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  image,
  url,
  type = 'website',
  jsonLd = null,
}) => {
  useEffect(() => {
    const resolvedUrl = url || (typeof window !== 'undefined' ? window.location.href : '');
    const resolvedImage = toAbsoluteUrl(image);
    const cleanDesc = description.trim().slice(0, 320);

    document.title = title;
    upsertMeta('name', 'description', cleanDesc);

    upsertMeta('property', 'og:site_name', 'GEMORA');
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', cleanDesc);
    upsertMeta('property', 'og:image', resolvedImage);
    if (resolvedUrl) {
      upsertMeta('property', 'og:url', resolvedUrl);
      upsertCanonical(resolvedUrl);
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', cleanDesc);
    upsertMeta('name', 'twitter:image', resolvedImage);

    const scriptId = 'gemora-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }

    return () => {
      document.title = DEFAULT_TITLE;
      upsertMeta('name', 'description', DEFAULT_DESC);
      upsertMeta('property', 'og:type', 'website');
      upsertMeta('property', 'og:title', DEFAULT_TITLE);
      upsertMeta('property', 'og:description', DEFAULT_DESC);
      upsertMeta('property', 'og:image', DEFAULT_IMAGE);
      upsertMeta('name', 'twitter:title', DEFAULT_TITLE);
      upsertMeta('name', 'twitter:description', DEFAULT_DESC);
      upsertMeta('name', 'twitter:image', DEFAULT_IMAGE);
      document.getElementById(scriptId)?.remove();
    };
  }, [title, description, image, url, type, jsonLd]);

  return null;
};