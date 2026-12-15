import { fmtNum } from '../../lib/format';
import apk from '../../data/apk.json';

/** Where the website serves the Android app from (apps/android/build.sh puts it there; the file is not in git). */
export const APK_URL = '/download/KrishiLoop.apk';
/** The facts of the APK now on the site, written by the build that made it: version, size, SHA-256. */
export { apk };
export const apkMb = (lang: Parameters<typeof fmtNum>[1]) => fmtNum(Math.round(apk.bytes / 1_048_576), lang);
