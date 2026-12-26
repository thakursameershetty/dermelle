import { ids } from './products'

// Sample reviews written for this concept, not from real customers.
export type ReviewTag = 'Dry' | 'Sensitive' | 'Redness' | 'New to skincare'
export const reviewTags: ReviewTag[] = ['Dry', 'Sensitive', 'Redness', 'New to skincare']
export const reviews: { tags: ReviewTag[]; text: string; who: string; product: string; stars: number }[] = [
  { tags: ['Dry'], text: 'My face used to feel tight ten minutes after washing. Now I forget about it until bedtime.', who: 'Ananya, 27, Pune', product: ids.cleanser, stars: 5 },
  { tags: ['Sensitive', 'Redness'], text: 'I read every label because most things sting. This one told me what was in it, and it didn’t sting.', who: 'Meera, 34, Bengaluru', product: ids.cica, stars: 5 },
  { tags: ['Dry', 'New to skincare'], text: 'Four steps, four colours. I finally have a routine I can manage before work.', who: 'Rohan, 31, Mumbai', product: ids.cream, stars: 5 },
  { tags: ['Redness'], text: 'My cheeks are calmer after two weeks, and it doesn’t sting when I put it on.', who: 'Kavya, 29, Chennai', product: ids.serum, stars: 5 },
  { tags: ['Sensitive'], text: 'I bought it because the label told me exactly how much panthenol I was getting.', who: 'Ishita, 36, Delhi', product: ids.serum, stars: 4 },
  { tags: ['Dry', 'New to skincare'], text: 'Three drops and I’m done. It sits well under my sunscreen.', who: 'Arjun, 25, Hyderabad', product: ids.serum, stars: 5 },
  { tags: ['Sensitive', 'New to skincare'], text: 'I use it on nights when I’m too tired for the sink. No rubbing, no redness.', who: 'Nikhil, 28, Jaipur', product: ids.micellar, stars: 4 },
  { tags: ['Dry'], text: 'Light enough for a humid commute, and my flaky patches have gone quiet.', who: 'Sana, 30, Kochi', product: ids.lotion, stars: 5 },
  { tags: ['Sensitive'], text: 'The first mineral sunscreen that doesn’t turn me grey in photos.', who: 'Tara, 33, Goa', product: ids.spf50, stars: 5 },
  { tags: ['Dry'], text: 'It looks like good skin, not like sunscreen. I reapply without thinking about it.', who: 'Dev, 38, Ahmedabad', product: ids.spf40, stars: 4 },
]

export const faqs: { q: string; a: string }[] = [
  { q: 'Will it sting sensitive skin?', a: 'It’s made for skin that reacts easily. Everyone’s skin is different, so try a little on your inner arm for 24 hours first.' },
  { q: 'Do I need all four steps?', a: 'No. Every product works on its own. Start with the one that solves your main problem, and add the rest when you’re ready.' },
  { q: 'Can I use it with retinol or vitamin C?', a: 'Yes for most people. If your skin is new to either, use them on different nights at first. If you’re under a dermatologist’s care, check with them.' },
  { q: 'When will I see a difference?', a: 'Tightness usually eases within days. Give redness and flaking about four weeks of daily use.' },
  { q: 'What if it doesn’t suit me?', a: 'Send it back within 30 days for a refund, even if you’ve opened it.' },
]
