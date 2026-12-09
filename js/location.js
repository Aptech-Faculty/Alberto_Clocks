window.ALBERTO = window.ALBERTO || {};

ALBERTO.initTicker = function () {
  var slots = document.querySelectorAll(".ticker-seq");
  var live = document.getElementById("ticker-live");
  var place = "Waiting for permission";
  var lastSpoken = "";

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function stamp() {
    var d = new Date();
    var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var date = days[d.getDay()] + ", " + months[d.getMonth()] + " " + pad(d.getDate()) + ", " + d.getFullYear();
    var time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit" });
    return date + "  |  Local time: " + time + "  |  Location: " + place;
  }

  function paint(speak) {
    var text = stamp();
    Array.prototype.forEach.call(slots, function (slot) {
      slot.textContent = text + "   ·   Alberto Watch Company   ·   " + text;
    });
    if (speak && live && text !== lastSpoken) {
      live.textContent = text;
      lastSpoken = text;
    }
  }

  paint(true);
  window.setInterval(function () { paint(false); }, 1000);
  window.setInterval(function () { paint(true); }, 60000);

  if (!navigator.geolocation) {
    place = "Location unavailable";
    paint(true);
    return;
  }

  navigator.geolocation.getCurrentPosition(function (pos) {
    var lat = pos.coords.latitude;
    var lon = pos.coords.longitude;
    var fallback = Math.abs(lat).toFixed(2) + (lat >= 0 ? "° N" : "° S") + ", " + Math.abs(lon).toFixed(2) + (lon >= 0 ? "° E" : "° W");
    place = fallback;
    paint(true);
    var url = "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + encodeURIComponent(lat) + "&longitude=" + encodeURIComponent(lon) + "&localityLanguage=en";
    fetch(url).then(function (res) {
      if (!res.ok) throw new Error("geocode");
      return res.json();
    }).then(function (data) {
      var city = data.city || data.locality || data.principalSubdivision;
      if (city) {
        var region = data.principalSubdivision && data.principalSubdivision !== city ? ", " + data.principalSubdivision : "";
        place = city + region;
        paint(true);
      }
    }).catch(function () {
      place = fallback;
      paint(true);
    });
  }, function () {
    place = "Location unavailable";
    paint(true);
  }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
};
