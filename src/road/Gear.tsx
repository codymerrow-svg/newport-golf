// What a piece of gear is and who makes it: a drawing for each kind of gear, and the brand's logo.
import type { CSSProperties, ReactNode } from "react";
import { own, type Brand, type Slot } from "./brands";
import { Mark } from "./CoMark";

/** Brands with a drawn logo in public/road/brand. Anyone else gets their name set in type. TO ADD ONE: drop in <key>.webp and add the key here. */
const DRAWN = new Set("gripfen tackbirch wickspur thumbwell-co knurlpine wrapstead palmlathe hickory-loop taperhush rainbraid flyntwalk turfloom dewstride-works heelbarrow lugfern weltgrove spikemere lacequarry soleharrier cleatborne loopwarden packthrush strapglen caddock-lane yardporter standbracken twillcairn brassdivot haulfinch pocketfell pinmoth dimplewick rollkestrel skiphollow pearlcarry zipkettle corewhistle orbweft hopmarsh flighthatch tipforge-nine kickspindle recoilfen torqueveil flexbarrow carbonknot spinefalcon bendrook launchbriar arcspoke lowscore-golf tightlist hallaway sailormade pling l-o-b-golf iliad scooter-camden copperhead mizumi strikezone-golf cincinnati-golf bellinardi pxq wilton bridgerock vokely evenstroll hanma miuro xxvo tour-ledge addams-golf toulouse seeless axle-one kirkwood-reserve mcgreggor len-hoagie yondex tacoma-irons sub-80 edelwise ski-putters perretti ewe-golf bobkat kranky avocado-golf swag-bandits duperstroke golf-stride lambkin fujimora project-why graffiti-design bad-temper kbz volviko virtue-golf snail-golf minfli low-flite foothill linguine nippin mitsubashi aldilo peerless-pete stitchwork whiffin-wraps ironic-grips purr-grips jumbo-snaximum tacky-macaroni star-gripe karmageddon-grips champ-keyhole slice-on-balls bridgegroan vise-advice title-missed calla-wayward top-flight-risk max-flop volvickery fujicurves project-sigh graphite-doodles false-temper kinda-bent-steel nippy-shafts al-dilly-dally us-tee-mamma-mia big-swoosher tribadas footglee over-armor ocelot g-three trevor-matthews pierre-miller kettle-co moon-mountain oreggio malbone echoe galvan-green sundae-red johnnie-q two-under jonesy cuatro-golf skecherz tru-lungz new-imbalance pum-meow achesics reebogey under-parmer all-bogeybirds hoppa-one-two adiduds sunscreen-mountain bogio vess-lol sunday-ish-golf-bags jonesing-bags bag-grandpa clickgearbox big-maximum-bag".split(" "));
const INKS = ["#14213d", "#7a1420", "#0d4a34", "#1b1b1f", "#0b4f7a", "#6a3410", "#47206b"];
const sum = (s: string) => [...s].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);

export function BrandMark({ b, big = false }: { b: Brand; big?: boolean }) {
  if (b.key.startsWith("own")) return <span className={"mark" + (big ? " big" : "")}><span className="co-own"><Mark n={own.logo} color={own.color === "#c9d0d6" ? "#6a747c" : own.color} />{b.name}</span></span>;
  const h = sum(b.key);
  return <span className={"mark" + (big ? " big" : "")}>{DRAWN.has(b.key) ? <img src={`./road/brand/${b.key}.webp`} alt={b.name} loading="lazy" /> : <span className={`word w${h % 4}${b.name.length > (h % 4 === 2 ? 11 : 13) ? " long" : ""}`} style={{ color: INKS[(h >>> 4) % INKS.length] } as CSSProperties}>{b.name}</span>}</span>;
}

const P = (d: string, o = 1) => <path d={d} opacity={o} />;
const L = (d: string, w = 3) => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const ART: Record<Slot, ReactNode> = {
  driver: <>{L("M41 4L27 27", 3.2)}{P("M29 24c4 3 5 8 3 12-3 6-11 8-19 6C6 40 3 35 5 30c2-6 12-9 24-6z")}<path d="M8 33c5 4 13 5 21 2" fill="none" stroke="#0b1022" strokeWidth="2" /></>,
  irons: <>{L("M35 3L25 29", 3.2)}{P("M22 27l6 2c1 5-1 11-4 15L8 41c-3-1-4-4-2-6z")}<path d="M12 36l12 3M15 32.500l10 2.500" fill="none" stroke="#0b1022" strokeWidth="1.800" /></>,
  wedges: <>{L("M34 3L27 25", 3.2)}{P("M23 23l7 2c4 8 1 17-6 20-7 2-15-1-18-6-1-3 1-5 4-6z")}<path d="M12 38l14 3M14 34l14 3M18 30l11 3" fill="none" stroke="#0b1022" strokeWidth="1.800" /></>,
  putter: <>{L("M27 3l-3 26", 3.2)}{P("M7 29h34v6c0 5-7 9-17 9S7 40 7 35z")}<path d="M24 32v9" stroke="#0b1022" strokeWidth="2.400" /></>,
  ball: <><circle cx="24" cy="24" r="19" />{[[17, 15], [25, 12], [32, 17], [13, 23], [21, 21], [29, 24], [36, 26], [16, 31], [24, 30], [31, 33], [22, 38]].map(([x, y]) => <circle key={x + "," + y} cx={x} cy={y} r="2.300" fill="#0b1022" opacity=".45" />)}</>,
  shaft: <>{L("M7 42L41 6", 5)}<path d="M12 33l5 5M18 26.500l5 5M24 20l5 5" stroke="#0b1022" strokeWidth="2.200" /></>,
  grips: <>{L("M13 38L33 12", 11)}{L("M36 8l5-6", 3.2)}<path d="M12 31l8 6M16.500 25.500l8 6M21 20l8 6M25.500 14.500l8 6" stroke="#0b1022" strokeWidth="2" opacity=".75" /></>,
  shoes: <>{P("M5 14c4 3 8 3 11 0l11 10c4 3 9 3 13 5 3 1 4 4 4 7H5z")}{P("M7 38h6v4H7zM18 38h6v4h-6zM30 38h6v4h-6z")}<path d="M19 17l-4 4M23 21l-4 4M27 24.500l-4 4" stroke="#0b1022" strokeWidth="2.200" /></>,
  shirt: <>{P("M17 5l7 6 7-6 13 8-5 10-5-2v22H14V21l-5 2-5-10z")}<path d="M24 11v11" stroke="#0b1022" strokeWidth="2.200" /></>,
  bag: <>{L("M17 12l-3-8M22 12V3M27 12l4-8", 3)}{P("M12 3.500c2-2 5-1 5 1l-3 2zM20 2h6v4h-4zM30 2.500c3-1 5 1 4 3l-4 1z")}{P("M12 12h19l-2 29c0 2-1 3-3 3h-9c-2 0-3-1-3-3z")}<path d="M12 17h19M16 26h11v11H16.500z" fill="none" stroke="#0b1022" strokeWidth="2" />{L("M31 15l11 28M31 20c8 3 8 13-1 18", 2.4)}</>,
};
export const GearIcon = ({ slot, size = 44 }: { slot: Slot; size?: number }) => <svg className="gear-icon" width={size} height={size} viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">{ART[slot]}</svg>;
