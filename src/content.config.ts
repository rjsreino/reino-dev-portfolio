import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const month = z.string().regex(/^\d{4}-\d{2}$/, 'use YYYY-MM');

/**
 * One file per project per language: src/content/projects/<locale>/<slug>.md
 * The page layout follows `tier`, so promoting a project is a one-word change.
 */
const projects = defineCollection({
	loader: glob({ pattern: '*/*.md', base: './src/content/projects' }),
	schema: ({ image }) => z.object({
		title: z.string(),
		summary: z.string(), // one-line problem / what it is
		tier: z.enum(['flagship', 'notable', 'archive']),
		order: z.number(), // lower comes first within a tier
		role: z.string(),
		team: z.string().optional(),
		start: month.optional(),
		end: z.union([month, z.literal('present')]).optional(),
		stack: z.array(z.string()).min(1),
		categories: z.array(z.enum(['web', 'mobile', 'backend', 'ai', 'data'])).min(1),
		outcome: z.object({ value: z.string(), label: z.string() }).optional(), // flagship: one number
		context: z.string().optional(), // e.g. the product's reach, not a personal result
		links: z
			.object({ repo: z.url(), live: z.url(), site: z.url() })
			.partial()
			.default({}),
		// Case study: the Markdown body holds its sections. Set true to publish /projects/<slug>/.
		caseStudy: z.boolean().default(false),
		diagram: z.enum(['vicky']).optional(), // architecture diagram component, see src/components/diagrams
		// Case-study screenshots. Leave `image` out to show a placeholder frame; add it later, e.g.
		// image: ../../../assets/projects/vicky/hud.png (path relative to this Markdown file)
		todo: z.array(z.string()).optional(), // notes for the author: never rendered
		gallery: z.array(z.object({ image: image().optional(), alt: z.string(), caption: z.string() })).default([]),
	}),
});

export const collections = { projects };
