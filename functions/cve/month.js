import { guardMonth } from '../_lib/guards.js';
export const onRequestGet = (ctx) => guardMonth(ctx);
