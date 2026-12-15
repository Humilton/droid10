import { guardCve } from '../_lib/guards.js';
export const onRequestGet = (ctx) => guardCve(ctx);
