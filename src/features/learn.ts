export interface Lesson { id: string; icon: string; title: string; summary: string; points: string[] }
export interface Question { q: string; options: string[]; answer: number; why: string }

export const LESSONS: Lesson[] = [
  { id: 'otp', icon: '🔐', title: 'OTP fraud', summary: 'Nobody genuine ever needs your OTP.',
    points: ['Banks, UPI apps and delivery agents never ask you to read out an OTP.', 'An OTP lets someone approve a payment or log in as you.', 'If you shared one: call your bank\'s official number at once and block the card/UPI; then call 1930.'] },
  { id: 'upi', icon: '💸', title: 'UPI & collect-request scams', summary: 'You never enter a PIN to receive money.',
    points: ['A "collect request" takes money from you; it never sends it.', 'Fake refund and cashback messages ask for your UPI PIN.', 'Only enter your PIN when YOU are paying someone you know.'] },
  { id: 'kyc', icon: '🪪', title: 'KYC / account-blocked scams', summary: '"Update KYC or your account will be blocked."',
    points: ['Banks do not complete KYC through SMS links or phone calls.', 'Fake links imitate bank sites to steal passwords and card details.', 'Visit the branch or use the official app you installed yourself.'] },
  { id: 'phish', icon: '🎣', title: 'Phishing links', summary: 'Look at the domain, not the logo.',
    points: ['Shortened links (bit.ly) hide the real site.', 'Look-alike domains: sbi-kyc-update.xyz is not sbi.co.in.', 'HTTPS only means the connection is encrypted, not that the site is honest.'] },
  { id: 'support', icon: '🎧', title: 'Fake customer support', summary: 'Numbers found via search or SMS may be fake.',
    points: ['Use the number printed on your card or the official website.', 'Never install screen-sharing apps (AnyDesk, TeamViewer) for "support".', 'Real support never asks for PIN, CVV or OTP.'] },
  { id: 'invest', icon: '📈', title: 'Investment & job scams', summary: 'Guaranteed returns do not exist.',
    points: ['"Double your money" and "earn ₹5000/day from home" are classic bait.', 'Paying a small fee first is the trap.', 'Check advisers on the SEBI website.'] },
];

export const QUIZ: Question[] = [
  { q: 'A caller from "your bank" asks for the OTP to stop a fraud. What do you do?', options: ['Share it quickly', 'Hang up and call the bank\'s official number', 'Share half of it'], answer: 1, why: 'Banks never need your OTP. The urgency is the trick.' },
  { q: 'You get a UPI collect request for a "refund". You should…', options: ['Accept and enter PIN', 'Decline it', 'Accept but not enter PIN'], answer: 1, why: 'Collect requests take money out. Refunds never require approval.' },
  { q: 'Which domain is most likely the real SBI?', options: ['sbi-kyc-update.xyz', 'onlinesbi.sbi', 'sbi.verify-login.top'], answer: 1, why: 'Scam sites add words and odd endings around a brand name.' },
  { q: 'A site shows a padlock (HTTPS). Is it safe?', options: ['Yes, always', 'Not necessarily', 'Only on mobile'], answer: 1, why: 'Scammers can get HTTPS certificates too.' },
  { q: 'An SMS says "Win ₹25 lakh! Pay ₹999 processing fee". This is…', options: ['A genuine prize', 'A lottery scam', 'A bank notice'], answer: 1, why: 'You cannot win a contest you never entered, and real prizes need no fee.' },
  { q: 'You already shared your OTP with a scammer. First step?', options: ['Wait and see', 'Call your bank and block card/UPI, then call 1930', 'Delete the SMS'], answer: 1, why: 'Minutes matter. Reporting quickly on 1930 can help freeze the money.' },
  { q: 'Where do you report cyber fraud in India?', options: ['cybercrime.gov.in / 1930', 'Any social media post', 'Only the local shop'], answer: 0, why: 'cybercrime.gov.in and helpline 1930 are the official channels.' },
  { q: '"Earn ₹5000 daily from home, no experience" is…', options: ['A fair job', 'A typical job scam', 'A government scheme'], answer: 1, why: 'Easy high pay plus upfront fees is a classic scam pattern.' },
];
