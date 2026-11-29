import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Newest first. A bare year sorts after the dated months of that year. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects');
  return projects.sort(
    (a, b) => b.data.start.localeCompare(a.data.start) || a.data.title.localeCompare(b.data.title)
  );
}

export const startYear = (project: Project) => project.data.start.slice(0, 4);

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
