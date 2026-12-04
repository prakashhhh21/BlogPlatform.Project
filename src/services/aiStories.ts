import { supabase } from '@/lib/supabase'
import type { PostInput } from '@/lib/types'

const TOPICS = [
  {
    title: 'The Quiet AI Revolution',
    setup: 'The most useful AI products are often quiet. They remove a repeated decision from a busy day without demanding a new ritual.',
    action: 'map one recurring decision, then let an AI assistant prepare the first draft while a person keeps the final say.',
  },
  {
    title: 'A Better Prompt Is a Better Brief',
    setup: 'Prompting becomes less mysterious when it is treated like product writing. Context, audience, constraints, and a clear definition of done still matter.',
    action: 'write a one-page brief before asking for an answer, and review where ambiguity made the result drift.',
  },
  {
    title: 'The Human in the Loop',
    setup: 'Human review is not a failure of automation. In high-trust work, it is the feature that keeps speed from becoming carelessness.',
    action: 'choose the moments where judgment matters most and design the workflow to pause there deliberately.',
  },
  {
    title: 'Small Models, Real Leverage',
    setup: 'Not every useful AI workflow needs the biggest model. A focused system with narrow context can be faster, cheaper, and easier to trust.',
    action: 'start with the smallest model that can complete one measurable task, then expand only when the evidence asks for it.',
  },
  {
    title: 'Designing for Better Questions',
    setup: 'AI interfaces are becoming places where people clarify their thinking. The best product may be the one that helps someone ask a sharper question.',
    action: 'add a moment of reflection before generation and make the user’s intent visible throughout the experience.',
  },
  {
    title: 'AI and the Shape of a Team',
    setup: 'When AI changes the pace of work, teams need new agreements about quality, ownership, and when to share unfinished thinking.',
    action: 'document the team’s review standards before the tools make the old assumptions invisible.',
  },
  {
    title: 'The Case for Slower Automation',
    setup: 'The fastest workflow is not always the healthiest one. A little friction can protect attention, privacy, and the quality of a decision.',
    action: 'remove automation from the parts of the process that deserve a considered human moment.',
  },
  {
    title: 'Making AI Feel Legible',
    setup: 'People trust a system more when they can understand what it is doing, what it knows, and where its confidence ends.',
    action: 'show sources, uncertainty, and the next useful action instead of hiding them behind a polished answer.',
  },
  {
    title: 'The New Craft of Editing',
    setup: 'Generative tools can create a first draft quickly, but taste still lives in the edit: choosing what stays, what changes, and what should never ship.',
    action: 'treat the first output as raw material and give the edit its own time, criteria, and owner.',
  },
  {
    title: 'A Practical AI Notebook',
    setup: 'The best way to learn AI is to keep a record of real attempts. Patterns appear when experiments are captured instead of left in a chat history.',
    action: 'save the input, output, decision, and lesson from every meaningful experiment for one month.',
  },
]

const ANGLES = [
  { title: 'for teams that care about craft', detail: 'A thoughtful workflow leaves more room for judgment instead of asking people to trade their standards for speed.' },
  { title: 'for the first hour of the day', detail: 'A small morning system can turn scattered context into a calm, actionable starting point.' },
  { title: 'inside a tiny product team', detail: 'Small teams can benefit most when the tool removes coordination cost rather than adding another dashboard.' },
  { title: 'without losing the human voice', detail: 'The goal is not to sound machine-perfect. It is to make the author’s point clearer and more useful.' },
  { title: 'as a weekly experiment', detail: 'A bounded experiment creates enough evidence to learn without pretending the first version is a final answer.' },
  { title: 'when the data is imperfect', detail: 'Good systems make uncertainty visible and give people a clear path to correct the record.' },
  { title: 'for a more focused workflow', detail: 'The most valuable automation often gives attention back instead of filling every quiet moment with more output.' },
  { title: 'at the edge of the interface', detail: 'The best experience may be a small suggestion at exactly the right moment, not a giant new surface.' },
  { title: 'when trust is the product', detail: 'Reliability is built from understandable behavior, honest boundaries, and a quick way to recover from mistakes.' },
  { title: 'as a note to your future self', detail: 'Every experiment becomes more valuable when the next person can see why the decision was made.' },
]

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export function buildAiStories(): PostInput[] {
  return TOPICS.flatMap((topic, topicIndex) =>
    ANGLES.map((angle, angleIndex) => ({
      title: `AI Field Note: ${topic.title} ${angle.title}`,
      category: ['AI & Craft', 'AI & Product', 'AI & Teams', 'AI & Ethics'][topicIndex % 4],
      tags: ['ai', slug(topic.title), slug(angle.title)],
      content: `## A small idea with large leverage\n\n${topic.setup} This note looks at ${angle.title} and asks what changes when we design for people first.\n\n${angle.detail} ${topic.action}\n\n> The best AI workflow leaves the human with better judgment, not less.\n\n### Try it this week\n\n- Choose one real task instead of a hypothetical use case.\n- Write down what a good result looks like before generating anything.\n- Review the output, keep the useful part, and record what you learned.\n\nThis is field note ${topicIndex * ANGLES.length + angleIndex + 1} in a growing collection about building with AI thoughtfully.`,
    })),
  )
}

export async function seedAiStories(authorId: string): Promise<number> {
  const stories = buildAiStories()
  const { data: existing, error: existingError } = await supabase
    .from('posts')
    .select('title')
    .eq('author_id', authorId)
    .like('title', 'AI Field Note:%')

  if (existingError) throw new Error(existingError.message)

  const existingTitles = new Set((existing ?? []).map((post) => post.title))
  const missingStories = stories.filter((story) => !existingTitles.has(story.title))
  if (missingStories.length === 0) return 0

  const { error } = await supabase.from('posts').insert(missingStories)
  if (error) throw new Error(error.message)
  return missingStories.length
}
