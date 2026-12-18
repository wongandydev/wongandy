import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** When a project wrapped up: its end, or its start if it has none. Ongoing outranks every date. */
const endKey = ({ data: { start, end } }: Project) => (end === 'present' ? '9999' : (end ?? start));

/** Most recently finished first. A bare year sorts after the dated months of that year. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects');
  return projects.sort(
    (a, b) =>
      endKey(b).localeCompare(endKey(a)) ||
      b.data.start.localeCompare(a.data.start) ||
      a.data.title.localeCompare(b.data.title)
  );
}

/** Where a project sits on the timeline: the year it wrapped up, or "now". */
export const timelineYear = (project: Project) =>
  project.data.end === 'present' ? 'now' : endKey(project).slice(0, 4);

/** The year the earliest project began. */
export const firstYear = (projects: Project[]) =>
  projects.map((p) => p.data.start.slice(0, 4)).sort()[0];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(value: string) {
  const [year, month] = value.split('-');
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

export function formatDateRange({ data: { start, end } }: Project) {
  if (!end) return formatDate(start);
  return `${formatDate(start)} — ${end === 'present' ? 'present' : formatDate(end)}`;
}

export const categoryLabel: Record<Project['data']['category'], string> = {
  work: 'work',
  client: 'client work',
  personal: 'personal project',
};

/**
 * The two shelves of the binder. Client work is work too, so it shelves with it.
 * Their pages are /projects/work/ and /projects/personal/.
 */
export type Shelf = 'work' | 'personal';
export const shelfOf = (project: Project): Shelf => (project.data.category === 'personal' ? 'personal' : 'work');

/** A project is a case study when its file carries a `caseStudy` block. Its page is /projects/<id>/. */
export const hasCaseStudy = (project: Project) => project.data.caseStudy !== undefined;
export const caseStudyHref = (project: Project) => `/projects/${project.id}/`;
