// Demo of radius-based filtering on made-up land parcels.
(function () {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.getElementById("parcels");
    const slider = document.getElementById("radius");
    const label = document.getElementById("radius-value");
    const count = document.getElementById("count");
    const METERS_PER_UNIT = 1;

    // Small seeded generator, so the map looks the same on every visit
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const add = (parent, name, attrs) => {
        const el = document.createElementNS(NS, name);
        for (const key in attrs) el.setAttribute(key, attrs[key]);
        return parent.appendChild(el);
    };

    const land = add(svg, "g", { transform: "rotate(-14 280 230)" });
    const parcels = [];

    // City blocks, each split into two rows of lots
    for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 6; col++) {
            const left = -110 + col * 142;
            const top = -90 + row * 98;
            for (let half = 0; half < 2; half++) {
                let x = left;
                while (x < left + 122) {
                    let width = 20 + random() * 18;
                    if (left + 122 - (x + width) < 18) width = left + 122 - x;
                    const y = top + half * 39;
                    const el = add(land, "rect", { x, y, width, height: 39, class: "parcel" });
                    parcels.push({ el, x: x + width / 2, y: y + 19.5 });
                    x += width;
                }
            }
        }
    }

    const river = add(svg, "path", { d: "M-30 400 C 90 340, 150 470, 290 424 S 470 350, 600 410", class: "river" });
    river.style.pointerEvents = "none";
    const ring = add(land, "circle", { class: "ring" });

    let subject = parcels.reduce((best, p) =>
        Math.hypot(p.x - 280, p.y - 190) < Math.hypot(best.x - 280, best.y - 190) ? p : best);

    function update() {
        const radius = Number(slider.value);
        let found = 0;
        for (const p of parcels) {
            const distance = Math.hypot(p.x - subject.x, p.y - subject.y) * METERS_PER_UNIT;
            const near = p !== subject && distance <= radius;
            p.el.classList.toggle("near", near);
            p.el.classList.toggle("subject", p === subject);
            if (near) found++;
        }
        ring.setAttribute("cx", subject.x);
        ring.setAttribute("cy", subject.y);
        ring.setAttribute("r", radius);
        label.textContent = radius + " m";
        count.textContent = found;
    }

    slider.addEventListener("input", update);
    for (const p of parcels) p.el.addEventListener("click", () => { subject = p; update(); });
    update();
})();
