/* Dein Geldmagnet, offline. Einmal geladen, laeuft er ohne Internet. */
var LAGER = "geldmagnet-2";
var DABEI = ["./", "./index.html", "./manifest.webmanifest",
             "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(LAGER).then(function(c){
    return c.addAll(DABEI).catch(function(){ return c.add("./index.html"); });
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(n){
    return Promise.all(n.map(function(k){ return k === LAGER ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  if(e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function(treffer){
      if(treffer) return treffer;
      return fetch(e.request).then(function(antwort){
        if(antwort && antwort.status === 200 && antwort.type === "basic"){
          var kopie = antwort.clone();
          caches.open(LAGER).then(function(c){ c.put(e.request, kopie); });
        }
        return antwort;
      }).catch(function(){ return caches.match("./index.html"); });
    })
  );
});
