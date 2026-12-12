import { describe, expect, it } from "vitest";
import { HOME_SCREEN_HINT_AFTER, canAddToHomeScreen, finishedDays, showsHomeScreenHint } from "./home-screen";

// User agents in the shape iPhone browsers send them on iOS 18.
const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const CHROME_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1";
const INSTAGRAM =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 356.0.0.24.70 (iPhone15,2; iOS 18_1; en_US; en; scale=3.00; 1179x2556; 661389734)";
const FACEBOOK =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 [FBAN/FBIOS;FBAV/488.0.0.48.106;FBBV/650000000;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.1;FBSS/3;FBCR/;FBID/phone;FBLC/en_US;FBOP/80]";
const TIKTOK =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1 musical_ly_37.5.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/en Region/US";

describe("canAddToHomeScreen", () => {
  it("is true in Safari on an iPhone that hasn't added Crispwit yet", () => {
    expect(canAddToHomeScreen({ standalone: false, userAgent: SAFARI })).toBe(true);
  });

  it("is true in other iPhone browsers, which add to the Home Screen from their own Share button", () => {
    expect(canAddToHomeScreen({ standalone: false, userAgent: CHROME_IOS })).toBe(true);
  });

  it("is false once Crispwit runs from the Home Screen", () => {
    expect(canAddToHomeScreen({ standalone: true, userAgent: SAFARI })).toBe(false);
  });

  it("is false where the browser isn't Apple's: no standalone flag at all, even with an iPhone user agent", () => {
    expect(canAddToHomeScreen({ standalone: undefined, userAgent: SAFARI })).toBe(false);
  });

  it("is false in apps' in-app browsers, which can't add to the Home Screen", () => {
    for (const userAgent of [INSTAGRAM, FACEBOOK, TIKTOK]) expect(canAddToHomeScreen({ standalone: false, userAgent })).toBe(false);
  });
});

describe("finishedDays", () => {
  it("counts the played days that were finished", () => {
    const days = {
      "2026-12-07": { doneAt: "2026-12-07T12:00:00.000Z" },
      "2026-12-08": {},
      "2026-12-09": { doneAt: "2026-12-09T12:00:00.000Z" },
    };
    expect(finishedDays(days)).toBe(2);
  });
});

describe("showsHomeScreenHint", () => {
  const ready = { canAdd: true, finished: HOME_SCREEN_HINT_AFTER, dismissed: false };

  it("shows once the player has finished three days on a phone that can add Crispwit", () => {
    expect(HOME_SCREEN_HINT_AFTER).toBe(3);
    expect(showsHomeScreenHint(ready)).toBe(true);
    expect(showsHomeScreenHint({ ...ready, finished: 10 })).toBe(true);
  });

  it("waits until the third day is finished", () => {
    expect(showsHomeScreenHint({ ...ready, finished: HOME_SCREEN_HINT_AFTER - 1 })).toBe(false);
  });

  it("stays hidden after the player closes it", () => {
    expect(showsHomeScreenHint({ ...ready, dismissed: true })).toBe(false);
  });

  it("stays hidden where Crispwit can't be added", () => {
    expect(showsHomeScreenHint({ ...ready, canAdd: false })).toBe(false);
  });
});
