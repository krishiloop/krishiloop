/**
 * Bangla (বাংলা) copy for the /receipt walk-through. Machine-written; pending native-speaker review.
 */
import type receipt from './en.receipt';

const d: Record<keyof typeof receipt, string> = {
  'rw.eyebrow': 'ধাপে ধাপে',
  'rw.title': 'একটি রসিদ কীভাবে তৈরি হয়, ধাপে ধাপে।',
  'rw.lead': 'পাঁচটি ধাপ, একটি আসল রসিদে দেখানো। কোনো ধাপ দেখতে তাতে চাপ দিন।',
  'rw.stepsLabel': 'পাঁচটি ধাপ',
  'rw.stepOf': '{total}টির মধ্যে {n}',
  'rw.back': 'এক ধাপ পেছনে',
  'rw.next': 'পরের ধাপ',
  'rw.play': 'চালান',
  'rw.pause': 'থামান',
  'rw.data.name': 'জমির তথ্য',
  'rw.data.title': 'শুরু হয় আপনার জমি থেকে।',
  'rw.data.body': 'আবহাওয়া আর আপনার ফসলের তথ্য ব্যবহার করা হয়। কিছুই আন্দাজ করা হয় না।',
  'rw.data.field': 'জমি',
  'rw.data.source': 'Open-Meteo।',
  'rw.rule.name': 'নিয়ম',
  'rw.rule.title': 'লেখা নিয়ম থেকেই পরামর্শ ঠিক হয়।',
  'rw.rule.body': 'পরামর্শ আসে বিশেষজ্ঞদের লেখা নিয়ম থেকে। কোনো এআই তা লেখে না।',
  'rw.rule.from': 'বাংলাদেশ ধান গবেষণা ইনস্টিটিউট।',
  'rw.sign.name': 'সই করা রসিদ',
  'rw.sign.title': 'পরামর্শের সঙ্গে একটি রসিদ তৈরি হয়।',
  'rw.sign.body': 'কৃষিলুপ রসিদে সই করে। কেউ একটি অক্ষর বদলালেও সই আর মেলে না।',
  'rw.sign.paper': 'পরামর্শের রসিদ',
  'rw.sign.rule': 'নিয়ম',
  'rw.sign.week': 'সপ্তাহ',
  'rw.check.name': 'যে কেউ যাচাই করতে পারেন',
  'rw.check.title': 'যে কেউ এটি যাচাই করতে পারেন।',
  'rw.check.body': 'কিউআর কোড স্ক্যান করুন। আপনার ব্রাউজার রসিদটি যাচাই করে। অ্যাকাউন্ট লাগে না।',
  'rw.check.line': 'এটি আসল, আর কিছুই বদলানো হয়নি।',
  'rw.check.try': 'এই রসিদ এখনই যাচাই করুন',
  'rw.recall.name': 'বাতিল',
  'rw.recall.title': 'ভুল নিয়ম ফিরিয়ে নেওয়া হয়।',
  'rw.recall.body': 'একজন কর্মকর্তা নিয়মটি বাতিল করেন। তখন সেই নিয়মের প্রতিটি রসিদে “বাতিল” লেখা দেখায়।',
  'rw.recall.line': 'এই নিয়মের সব রসিদ: বাতিল।',
  'rw.recall.try': 'কর্মকর্তাদের পাতায় বাতিল করে দেখুন',
};

export default d;
