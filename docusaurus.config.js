const course = require('./course.config.json');
const {isPublishedCourse} = require('./src/utils/course-policy.js');

const navigationVersion = '2026.07.07.1';
const navigationUrl = `https://skunkworksacademy.com/assets/academy-navigation.js?v=${navigationVersion}`;
const faviconBlack = 'https://raw.githubusercontent.com/skunkworks-academy/www/refs/heads/main/images/favicon-black.png';
const faviconWhite = 'https://raw.githubusercontent.com/skunkworks-academy/www/refs/heads/main/images/favicon-white.png';

const config = {
  favicon: 'images/favicon-search.png',
  title: `${course.courseCode} | ${course.title}`,
  tagline: course.summary,
  url: course.siteUrl,
  baseUrl: '/',
  trailingSlash: true,
  organizationName: 'skunkworks-academy',
  projectName: course.repository,
  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  future: {
    v4: {
      removeLegacyPostBuildHeadAttribute: true,
    },
    faster: true,
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    localeConfigs: {
      en: {htmlLang: course.locale},
    },
  },
  headTags: [
    {tagName: 'link', attributes: {rel: 'stylesheet', href: 'https://www.skunkworksacademy.com/assets/academy-brand-theme.css?rev=2026.11.05.2'}},
    {tagName: 'script', attributes: {src: 'https://www.skunkworksacademy.com/assets/academy-navigation-v11.js?v=2026.09.08.2&nav=2026.12.06.1', defer: 'true', 'data-skunkworks-react-safe': 'true'}},
    {
      tagName: 'link',
      attributes: {rel: 'icon', type: 'image/png', href: 'https://www.skunkworksacademy.com/images/favicon-search.png', media: '(prefers-color-scheme: light)'},
    },
    {
      tagName: 'link',
      attributes: {rel: 'icon', type: 'image/png', href: 'https://www.skunkworksacademy.com/images/favicon-search-dark.png', media: '(prefers-color-scheme: dark)'},
    },
    {
      tagName: 'link',
      attributes: {rel: 'apple-touch-icon', href: faviconBlack},
    },
    {
      tagName: 'script',
      attributes: {
        src: navigationUrl,
        defer: 'true',
        'data-skunkworks-global-nav': 'v6',
      },
    },
  ],
  presets: [
    [
      'classic',
      {
        docs: false,
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.7,
          ignorePatterns: ['/login/**', '/pathways/ghes-administrator/**', '/courses/ghes-*/**', '/courses/storage-defender-cluster-operations/**'],
        },
      },
    ],
  ],
  themeConfig: {
    image: faviconBlack,
    metadata: [
      {name: 'description', content: course.summary},
      {name: 'author', content: 'Skunkworks Academy'},
      {name: 'robots', content: isPublishedCourse(course) ? 'index,follow,max-image-preview:large,max-snippet:-1' : 'noindex,follow'},
      {name: 'theme-color', content: '#050505'},
      {property: 'og:locale', content: 'en_ZA'},
      {property: 'og:type', content: 'website'},
      {property: 'og:site_name', content: 'Skunkworks Academy'},
      {name: 'twitter:card', content: 'summary_large_image'},
    ],
    colorMode: {
      defaultMode: 'dark',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
  },
  customFields: {
    course,
    navigationVersion,
  },
};

module.exports = config;
