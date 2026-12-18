# Shops SDK — standalone

The vendor system from Lessons 13–28 with **no game server attached**:
plain JavaScript, plain JSON state, runs in a browser or Node.

```js
import { newState, buy, eat, workShift, cityHour } from "./shops.js";

const state = newState();               // 6000 gold, shelves at 80%
buy(state, "tanazAmmo", "pistolAmmo", 20);
buy(state, "glizzysDepot", "glizzyDog", 1);
eat(state, "glizzyDog");
workShift(state, "taxi");               // +40 gold, one city hour passes
cityHour(state);                        // demand drains, needs drain,
                                        // auto-restock every 4 hours
localStorage.setItem("save", JSON.stringify(state));
```

Rules carried over exactly: check → move → report on every buy, shelves
top **up to** 80% of capacity (fills only), the city buys while you shop,
hunger −10/hr and thirst −15/hr, Lesson 1 prices, Lesson 3 job pays.

`../site/index.html` is a plain site built on this SDK — open it in any
browser, no build step, no server.
