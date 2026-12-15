import {defineType} from 'sanity'

export default defineType({
  name: 'siteAllProjects',
  title: 'Site All Projects',
  type: 'document',
  fields: [
    {
      name: 'sectionTitle',
      title: 'Section Title',
      type: 'string',
      validation: (Rule) => Rule.required().min(3),
    },
    {
      name: 'sectionSubtitle',
      title: 'Section Subtitle',
      type: 'string',
    },
    {
      name: 'backgroundImage',
      title: 'Background Image',
      type: 'image',
      options: {hotspot: true},
    },
    {
      name: 'projects',
      title: 'Projects',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'title',
              title: 'Project Title',
              type: 'string',
              validation: (Rule) => Rule.required().min(2),
            },
            {
              name: 'slug',
              title: 'Project Slug',
              type: 'slug',
              options: {source: 'title', maxLength: 96},
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'image',
              title: 'Project Image',
              type: 'image',
              options: {hotspot: true},
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'accentColor',
              title: 'Accent Color',
              description: 'Brand colour used on the card, as a hex code, e.g. #F4C430',
              type: 'string',
              validation: (Rule) => Rule.regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, {name: 'hex colour'}),
            },
            {
              name: 'tags',
              title: 'Tags',
              description: 'Short chips shown on the card, e.g. Custom Theme, Liquid + JS',
              type: 'array',
              of: [{type: 'string'}],
              options: {layout: 'tags'},
            },
            {
              name: 'description',
              title: 'Project Description',
              type: 'text',
              rows: 8,
            },
            {
              name: 'industry',
              title: 'Industry',
              description: 'Shown on the project page, e.g. Food & Pantry',
              type: 'string',
            },
            {
              name: 'about',
              title: 'About the Brand',
              description: 'Project page: who the brand is',
              type: 'text',
              rows: 5,
            },
            {
              name: 'whatIBuilt',
              title: 'What I Built',
              description: 'Project page: what you built for this store',
              type: 'text',
              rows: 6,
            },
            {
              name: 'link',
              title: 'Project Link',
              type: 'object',
              fields: [
                {
                  name: 'label',
                  title: 'Button Label',
                  type: 'string',
                },
                {
                  name: 'href',
                  title: 'URL',
                  type: 'url',
                },
              ],
            },
          ],
          preview: {
            select: {
              title: 'title',
              media: 'image',
            },
          },
        },
      ],
    },
  ],
})
