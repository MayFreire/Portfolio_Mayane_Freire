function easterSunday(year) {
    // Gregorian computus. UTC keeps date arithmetic independent of device time zones.
    const cycle = year % 19;
    const century = Math.floor(year / 100);
    const centuryYear = year % 100;
    const moon = (19 * cycle + century - Math.floor(century / 4)
        - Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3) + 15) % 30;
    const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(centuryYear / 4)
        - moon - centuryYear % 4) % 7;
    const correction = Math.floor((cycle + 11 * moon + 22 * weekday) / 451);
    const date = moon + weekday - 7 * correction + 114;
    return Date.UTC(year, Math.floor(date / 31) - 1, date % 31 + 1);
}

function headerSeason(year, month, day) {
    const today = Date.UTC(year, month - 1, day);
    const oneDay = 86400000;
    const easter = easterSunday(year);
    const carnival = easter - 47 * oneDay;
    const fixed = (m, d) => Date.UTC(year, m - 1, d);
    const secondSunday = m => fixed(m, 8 + (7 - new Date(fixed(m, 1)).getUTCDay()) % 7);
    const mothersDay = secondSunday(5);
    const fathersDay = secondSunday(8);
    const seasons = [
        [fixed(12, 26), fixed(12, 31), "🎆 ✨", "#f9ce76"],
        [fixed(1, 1), fixed(1, 6), "🎆 ✨", "#f9ce76"],
        [fixed(12, 1), fixed(12, 25), "🎄 ✨", "#86efac", "christmas"],
        [carnival - 3 * oneDay, carnival, "🎭 🎊", "#d8b4fe"],
        [fixed(3, 8), fixed(3, 8), "🌷 ✦", "#f9a8d4"],
        [easter - 6 * oneDay, easter, "🐰 🥚", "#f9a8d4"],
        [mothersDay - 2 * oneDay, mothersDay, "💐 ♡", "#f9a8d4"],
        [fixed(6, 20), fixed(6, 29), "🎏 🔥", "#fdba74"],
        [fathersDay - 2 * oneDay, fathersDay, "💙 ✦", "#93c5fd"],
        [fixed(9, 7), fixed(9, 7), "🇧🇷 ✦", "#86efac"],
        [fixed(10, 12), fixed(10, 12), "🎈 ✦", "#f9a8d4"],
        [fixed(11, 15), fixed(11, 15), "🇧🇷 ✧", "#fde68a"]
    ];
    return seasons.find(([start, end]) => today >= start && today <= end);
}

function decorateHeader() {
    const logo = document.querySelector(".header .logo");
    if (!logo) return;

    const parts = new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Recife", year: "numeric", month: "numeric", day: "numeric"
    }).formatToParts(new Date());
    const dates = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
    const season = headerSeason(dates.year, dates.month, dates.day);
    if (!season) return;

    const [, , symbols, color, theme] = season;
    const header = logo.closest(".header");
    if (theme === "christmas") {
        const lights = document.createElement("div");
        lights.className = "header-christmas-lights";
        lights.setAttribute("aria-hidden", "true");
        for (let index = 0; index < 52; index++) {
            lights.append(document.createElement("span"));
        }
        header.append(lights);
        return;
    }

    const ornaments = document.createElement("span");
    ornaments.className = "header-ornaments";
    ornaments.setAttribute("aria-hidden", "true");
    ornaments.textContent = symbols;
    logo.append(ornaments);
    header.style.setProperty("--season-accent", color);
}

decorateHeader();
