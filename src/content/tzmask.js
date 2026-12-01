/* ProxyFaMega — timezone mask content script (v2.5 anti-detection)
 *
 * While a proxied mode is active and "timezone mask" is enabled, the
 * background stores the exit IP's timezone under PFM.KEY_TZ. This script
 * (isolated world, document_start) reads it and injects a tiny override into
 * the page's MAIN world so scripts see the exit country's timezone instead of
 * the real local one — one of the most common proxy-detection signals.
 *
 * Best effort by design: the storage read is async, so a page that probes the
 * timezone in the very first milliseconds may still see the real value.
 * No data ever leaves the browser; nothing is sent anywhere. */
'use strict';

(function () {
  try {
    var api = (typeof browser !== 'undefined' && browser.storage) ? browser : chrome;
    if (!api || !api.storage || !api.storage.local) return;

    api.storage.local.get(['pfm:tzmask'], function (res) {
      try {
        if (api.runtime && api.runtime.lastError) return;
        var mask = res && res['pfm:tzmask'];
        var tz = mask && mask.tz;
        if (!tz || typeof tz !== 'string' || !/^[A-Za-z0-9_+\-\/]+$/.test(tz)) return;

        var src =
          '(function(){' +
          'var TZ=' + JSON.stringify(tz) + ';' +
          'try{' +
          /* Intl: resolvedOptions().timeZone is what nearly all detectors read */
          'var _ro=Intl.DateTimeFormat.prototype.resolvedOptions;' +
          'Intl.DateTimeFormat.prototype.resolvedOptions=function(){' +
          'var o=_ro.call(this);o.timeZone=TZ;return o;' +
          '};' +
          /* Date.getTimezoneOffset: minutes to ADD to local time to get UTC */
          'function asUTC(d){' +
          'var p={};' +
          'new Intl.DateTimeFormat("en-US",{timeZone:TZ,hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"}).formatToParts(d)' +
          '.forEach(function(x){p[x.type]=x.value;});' +
          'return Date.UTC(+p.year,+p.month-1,+p.day,(+p.hour)%24,+p.minute,+p.second);' +
          '}' +
          'Date.prototype.getTimezoneOffset=function(){' +
          'try{return -Math.round((asUTC(this)-this.getTime())/60000);}catch(e){return 0;}' +
          '};' +
          '}catch(e){}' +
          '})();';

        var s = document.createElement('script');
        s.textContent = src;
        var parent = document.head || document.documentElement;
        parent.appendChild(s);
        s.remove();
      } catch (e) { /* ignore */ }
    });
  } catch (e) { /* no storage api — never break the page */ }
})();
