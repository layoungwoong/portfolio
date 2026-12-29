(function () {
  const ratios = {
    'images/case-studies/ambassador-photo.jpg': 3.308824,
    'images/thumbnails/clo-student-ambassador-new.png': 1.777778,
    'images/carousel/clo-student-ambassador-07.jpg': 1.778656,
    'images/carousel/clo-student-ambassador-04.jpg': 1.5,
    'images/carousel/clo-student-ambassador-05.jpg': 1.5,
    'images/carousel/clo-student-ambassador-03.jpg': 1.502504,
    'images/carousel/clo-summit-ny-08.jpg': 1.778656,
    'images/carousel/clo-summit-ny-09.jpg': 1.778656,
    'images/case-studies/ny-venue.jpg': 1.498751,
    'images/carousel/clo-summit-ny-11.jpg': 1.778656,
    'images/case-studies/ny-audience.jpg': 1.498751,
    'images/carousel/marvelous-designer-summit-03.jpg': 1.5,
    'images/carousel/marvelous-designer-summit-02.jpg': 1.5
  };
  const pic = (src, caption) => `<figure style="--image-ratio:${ratios[src] || 1.5}"><img src="${src}" alt="${caption}" loading="lazy"><figcaption>${caption}</figcaption></figure>`;
  const stats = items => `<dl class="cs-stats">${items.map(([value,label])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  const flow = items => `<ol class="cs-flow">${items.map(([title,body],i)=>`<li><small>0${i+1}</small><div><h4>${title}</h4><p>${body}</p></div></li>`).join('')}</ol>`;
  const heading = (number,title) => `<header class="cs-heading"><span>${number}</span><h3>${title}</h3></header>`;
  const film = (id,label) => `<div class="cs-film"><iframe loading="lazy" src="https://www.youtube.com/embed/${id}?rel=0" title="${label}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer">${label} ↗</a></div>`;
  const studentWork = (items) => `<div class="cs-student-grid">${items.map(([file,title,description]) => `<figure><a href="images/case-studies/ambassador/${file}.jpg" target="_blank" rel="noopener noreferrer"><img src="images/case-studies/ambassador/${file}.jpg" alt="Student team work: ${title}" loading="lazy"${file === 'p21-4' ? ' style="object-position:right center"' : ''}></a><figcaption><strong>${title}</strong><span>${description}</span></figcaption></figure>`).join('')}</div>`;
  const reportPhoto = (file,caption) => `<figure><a aria-labelledby="caption-${file}" href="images/case-studies/ambassador/${file}.jpg" target="_blank" rel="noopener noreferrer"><img src="images/case-studies/ambassador/${file}.jpg" alt="${caption}" loading="lazy"></a><figcaption id="caption-${file}">${caption}</figcaption></figure>`;
  const bars = (rows, max) => `<div class="cs-bars">${rows.map(([label,value])=>`<div><span>${label}</span><div class="cs-bar-track"><i style="width:${value/max*100}%"></i></div><b>${value}</b></div>`).join('')}</div>`;
  function aquarium() {
    const items = [
      ['Cop 223','Pineapple cans','02','left',510,685,160,800,'For Cop 223, the expiry dates on the cans mark the time he gives himself to wait for a lost love.'],
      ['The blonde','Red sunglasses','04','center',1290,327,1760,225,'The red frames catch the neon light, but the dark lenses keep the woman’s expression a mystery.'],
      ['Cop 663','Model airplane','05','right',1170,665,1760,800,'A plane that can no longer take off sits on the gravel, a reminder of the flight attendant who left Cop 663.'],
      ['Faye','Rubber gloves','03','center',570,335,160,225,'Faye quietly rearranges the apartment while Cop 663 is away. The gloves hanging over the tank are a trace of her visits.']
    ];
    const number = i => String(i+1).padStart(2,'0');
    return `<div class="ck-map">
      <div class="ck-stage">
        <img src="images/case-studies/chungking/daylight.jpg" width="1920" height="1080" loading="lazy" alt="Chungking Express · Daylight">
        <div class="ck-markers">
          <svg viewBox="0 0 1920 1080" aria-hidden="true">
            ${items.map(([,,,,x,y,u,v])=>`<g><path d="M${u} ${v} H${u<960?320:1600} L${x} ${y}"/><circle cx="${x}" cy="${y}" r="13"/></g>`).join('')}
          </svg>
          ${items.map(([,,,,,,x,y],i)=>`<button type="button" data-object="${i}" style="left:${x/19.2}%;top:${y/10.8}%" aria-labelledby="ck-name-${i}">${number(i)}</button>`).join('')}
        </div>
      </div>
      <div class="ck-toolbar"><span>DAYLIGHT</span><button type="button" class="ck-toggle" aria-pressed="true"><span class="ck-label">Show markers</span></button></div>
      <div aria-live="polite" class="ck-story">
        ${items.map(([name,object,,,,,,,story],i)=>`<div hidden><b id="ck-name-${i}">${number(i)} · <span class="ck-label">${name}</span> / <span class="ck-label">${object}</span></b><p class="cs-note">${story}</p></div>`).join('')}
      </div>
      <div class="ck-objects">
        ${items.map(([name,object,file,pos],i)=>`<button type="button" data-object="${i}">
          <img loading="lazy" src="images/carousel/chungking-express-${file}.jpg" alt="" style="object-position:${pos} center">
          <b>${number(i)} · <span class="ck-label">${name}</span></b><span class="ck-label">${object}</span>
        </button>`).join('')}
      </div>
    </div>`;
  }

  window.portfolioCaseStudies = {
    '重慶森林 · Chungking Express': `
      <section>
        ${heading('01 / CONCEPT','Hong Kong in a fish tank')}
        <p class="cs-note">In Wong Kar-wai’s Chungking Express (1994), Cop 663’s apartment seems to share his heartbreak. I imagined the fish tank in his room as a miniature Hong Kong, where four people drift in and out of one another’s lives.</p>
      </section>
      <section>
        ${heading('02 / CHARACTERS & OBJECTS','Four characters, four objects')}
        ${aquarium()}
      </section>
      <section>
        ${heading('03 / COMPOSITION','From layout sketch to final render')}
        <div class="ck-comparison">
          <figure>
            <a href="images/case-studies/chungking/layout.png" target="_blank" rel="noopener" aria-labelledby="ck-plan">
              <img src="images/case-studies/chungking/layout.png" alt="" loading="lazy">
            </a>
            <figcaption id="ck-plan" class="ck-label">Original layout · Open full sketch ↗</figcaption>
          </figure>
          <figure>
            <img src="images/case-studies/chungking/daylight.jpg" alt="" loading="lazy">
            <figcaption class="ck-label">Final render</figcaption>
          </figure>
        </div>
        <p class="cs-note">I placed the neon title at the center of the tank, borrowing the red glow of Hong Kong’s street signs. In the final render, the plane rests on the gravel and the sunglasses hang beside a stream of bubbles.</p>
      </section>`,
    '日月五峰圖 · Irworobongdo': `
      <section>
        ${heading('01 / CONCEPT','From a royal folding screen to the arrivals hall')}
        <p class="cs-note">In Joseon palaces, a folding screen depicting the sun, the moon and five peaks stood behind the royal throne. Its landscape symbolized royal authority and the hope that the dynasty would endure.</p>
        <p class="cs-note">For travelers arriving in Korea, I reimagined that wish for continuity as a welcome and a hope for Korea’s lasting prosperity.</p>
      </section>
      <section>
        ${heading('02 / MOTION & 3D','How the landscape comes together')}
        <div class="painting-sequence">
          <figure>
            <div><img loading="lazy" src="images/carousel/irworobongdo-01.jpg" alt=""></div>
            <figcaption><b>01 / SUN & MOON</b><p class="cs-note">I began with the sun and moon, letting their paths draw the eye across the wide screen.</p></figcaption>
          </figure>
          <figure>
            <div><img loading="lazy" src="images/carousel/irworobongdo-05.jpg" alt=""></div>
            <figcaption><b>02 / PINE TREES</b><p class="cs-note">I reduced the pines to simple lines and shapes, repeating the curves of their branches to build a forest.</p></figcaption>
          </figure>
          <figure>
            <div><img loading="lazy" src="images/carousel/irworobongdo-06.jpg" alt=""></div>
            <figcaption><b>03 / FIVE PEAKS</b><p class="cs-note">I layered the five peaks in 3D. As the trees part, the familiar composition of the folding screen comes into view.</p></figcaption>
          </figure>
        </div>
      </section>`,
    'CLO Student Ambassador': `
      ${stats([['100%','VISUAL DESIGN'],['Sole visual designer / 3 organizers','TEAM'],['Mar 14 – Jul 3, 2026','PROGRAM PERIOD']])}
      <section>${heading('01 / CONCEPT','A student’s imagination, beyond the physical world.')}
      ${flow([['Product','CLO’s 3D garment simulation.'],['Idea','A student creating garments while seated on a cloud.'],['System','One concept, expressed in two visual styles.']])}</section>
      <section>${heading('02 / VISUAL DIRECTION','One idea. Two visual languages.')}
      <div class="cs-pair">${pic('images/case-studies/ambassador-photo.jpg','A / AI PHOTOGRAPHY · ATMOSPHERE & IMMERSION')}${pic('images/thumbnails/clo-student-ambassador-new.png','B / KITSCH GRAPHICS · YOUTHFUL ENERGY')}</div>
      <p class="cs-note">A shared concept connects both styles. AI-generated photography sets the mood; simplified, kitschy graphics bring a youthful tone to student-facing touchpoints.</p></section>
      <section>${heading('03 / MERCHANDISE & APPLICATION','From key visual to merchandise.')}
      <div class="cs-pair">${pic('images/carousel/clo-student-ambassador-07.jpg','VISUAL & MERCHANDISE SYSTEM')}${pic('images/carousel/clo-student-ambassador-04.jpg','PROGRAM MERCHANDISE')}</div>
      ${flow([['Key visual','Developed the concept and both visual versions.'],['Merchandise','Designed and produced the program merchandise.'],['Guidelines','Presented design guidelines to participants.']])}</section>
      <section>${heading('04 / PROGRAM EXPERIENCE','Bringing the identity into the student experience.')}
      <div class="cs-timeline"><div><b>Mar 14</b><span>Opening</span></div><div><b>May 09</b><span>Workshop</span></div><div><b>Jul 03</b><span>Closing</span></div></div>
      <div class="cs-pair">${pic('images/carousel/clo-student-ambassador-05.jpg','DESIGN GUIDELINES IN PRACTICE')}${pic('images/carousel/clo-student-ambassador-03.jpg','CLO STUDENT AMBASSADOR COMMUNITY')}</div>
      <div class="cs-access-layout"><div>
      <h4 class="cs-barrier">Barrier-Free Communication</h4><p class="cs-note">The cohort included a student with a visual impairment. To give students more than one way to follow discussions, the team combined online messaging with support at in-person events.</p>
      ${flow([['Written communication','The program team used Discord messaging as the central channel for accessible communication.'],['Live interpretation','Professional sign language interpreters supported every in-person session.']])}
      </div><div class="cs-photo-stack">${reportPhoto('p37-1','A handwritten letter from a student with a visual impairment')}${reportPhoto('p38-3','Sign language interpretation during an in-person session')}</div></div>
      </section>
      <section>${heading('05 / STUDENT WORK','A platform for different creative voices.')}
      <p class="cs-note">Five teams developed two rounds of digital fashion collections. The work below was created by student ambassadors; my role was the program’s visual identity and design guidance.</p>
      <div class="cs-round"><span>ROUND 01</span><p>Original stories, from identity and belonging to nature and imagined futures.</p></div>
      ${studentWork([
        ['p21-1','On Being Late Club','Youth beyond fixed schedules and expectations.'],
        ['p21-2','Family Photobook','Belonging within an imagined family.'],
        ['p21-3','Breathe of Nature','Humanity and nature in coexistence.'],
        ['p21-5','Avatar in Martian','Body and identity in an unfamiliar world.'],
        ['p21-4','Neo Haenyeo','Jeju’s haenyeo spirit through futuristic fashion.']
      ])}
      <div class="cs-round"><span>ROUND 02</span><p>Met Gala-inspired collections, reinterpreting art, heritage, and the human form.</p></div>
      ${studentWork([
        ['p24-1','Chamber of Joseon','Joseon interiors and everyday objects.'],
        ['p24-2','The Mutant Muse','Reconfigured bodies and sculptural garments.'],
        ['p24-3','After the Flash','Digital recreations of 2026 Met Gala looks.'],
        ['p24-5','Beyond the Canvas','Painting translated into digital fashion.'],
        ['p24-4','Korean Heritage','Traditional crafts as digital haute couture.']
      ])}
      <p class="cs-caption">Student team collections · Select an image to view the full work.</p></section>
      <section>${heading('06 / IMPACT & RESULTS','What the program produced—and what it taught us.')}
      <p class="cs-note">Program-wide outcomes from student-created content. These figures describe the collective program, rather than the impact of the visual identity alone.</p>
      <div class="cs-results-grid"><div class="cs-result-block"><h4>Published content</h4><p class="cs-result-summary">128 pieces <span>against a target of 60–120</span></p>
      ${bars([['Instagram',80],['Blog',32],['YouTube',16]],80)}
      <p class="cs-caption">Includes in-person meetup recaps.</p></div>
      <div class="cs-result-block"><h4>Reach & completion</h4><dl class="cs-result-list"><div><dt>All projects completed</dt><dd>100%</dd></div><div><dt>Views measured 7 days after posting</dt><dd>112,583</dd></div><div><dt>Cumulative video views, Aug 2026</dt><dd>284,000</dd></div></dl><p class="cs-caption">7-day results cover March–May assignments; June excluded. August totals cover Reels, Shorts, and videos; blogs excluded. The two totals use different scopes.</p></div></div>
      <div class="cs-survey"><div><span>Very satisfied</span><b>80%</b></div><div><span>Highly helpful for growth</span><b>86.7%</b></div><div><span>Highly likely to recommend</span><b>93.3%</b></div></div>
      <p class="cs-caption">Cohort 1 participant survey</p>
      <div class="cs-feedback-layout"><div class="cs-quote-list">
        <blockquote><p>“Loved the welcome merch at the opening ceremony!”</p><cite>Participant feedback</cite></blockquote>
        <blockquote><p>“Team missions significantly improved my CLO skills, and creating a lookbook with my team was a great experience.”</p><cite>Participant feedback</cite></blockquote>
      </div><div class="cs-photo-stack">${reportPhoto('p38-2','PEER CONVERSATIONS')}${reportPhoto('p38-10','SHARING WORK AND IDEAS')}</div></div>
      ${flow([['Show the process','Process, trial-and-error, and problem-solving content outperformed final showcases.'],['Look beyond followers','A CLO-focused account with 270 followers generated 106K views. Craft and content strategy mattered.'],['Match the format','Instagram offered volatile reach; blogs provided steadier search-driven discovery. Evaluate each format accordingly.']])}
      </section>`,
    'CLO Summit NY': `
      ${stats([['Approx. 4 months / 2025','INVOLVEMENT'],['80%','KEY VISUAL'],['100%','HERO FILM']])}
      <section>${heading('01 / FROM GARMENT TO IDENTITY','A garment becomes the event’s visual identity.')}
      ${flow([['Garment','Created the main 3D garment.'],['Render & layout','Rendered the garment and composed the layout.'],['Key visual','Built the visual used throughout the event.']])}
      <div class="cs-pair">${pic('images/carousel/clo-summit-ny-08.jpg','MAIN GARMENT')}${pic('images/carousel/clo-summit-ny-09.jpg','GARMENT DETAIL')}</div></section>
      <section>${heading('02 / MOTION & SPACE','From screen to venue.')}
      <p class="cs-note">I produced the hero film independently. It played at the opening and between event segments, while the key visual extended across the venue.</p>
      <div class="cs-venue-grid">${pic('images/case-studies/ny-venue.jpg','KEY VISUAL ACROSS THE VENUE')}${pic('images/carousel/clo-summit-ny-11.jpg','ON-SITE SCREEN APPLICATION')}${pic('images/case-studies/ny-audience.jpg','CLO SUMMIT NEW YORK 2025')}</div></section>
      <section>${heading('03 / COLLABORATION','Connecting production and the venue remotely.')}
      <div class="cs-network"><img class="cs-network-map" src="images/case-studies/seoul-new-york.svg?v=nats" alt="Pacific-centered world map connecting Seoul and New York with an animated, two-way communication line."><div class="cs-network-details"><div><span>SEOUL / PRODUCTION</span><p>Garment · Key visual · Hero film</p></div><div><span>VIA THE COORDINATOR</span><p>Regular communication · On-site checks</p></div><div><span>NEW YORK / VENUE</span><p>Venue graphics · Film screening</p></div></div></div><p class="cs-caption">Working without an on-site visit, I stayed in close contact with the coordinator to review applications across locations and time zones.</p></section>
      <section>${heading('04 / EVENT RECORD','The identity in context.')}
      ${film('fW9Fs1Osfx8','EVENT RECAP')}
      </section>`,
    'Marvelous Designer User Summit': `
      ${stats([['Approx. 2 months','INVOLVEMENT'],['Approx. 80%','KEY VISUAL & MERCHANDISE'],['Seoul / 2024','LOCATION & YEAR']])}
      <section>${heading('01 / JOIN & DEFINE','Joining mid-project. Defining the visual direction.')}
      ${flow([['Join','Joined immediately after starting at CLO, with a key visual still needed.'],['Propose','My proposed idea helped finalize the creative direction.'],['Produce','Contributed approximately 80% of the key visual and merchandise design.']])}</section>
      <section>${heading('02 / VISUAL DIRECTION','Summer energy in signature orange.')}
      <p class="cs-note">Summer’s energy and Marvelous Designer’s signature orange shaped a shared direction for the event visuals and merchandise.</p>
      <div class="cs-pair">${pic('images/carousel/marvelous-designer-summit-03.jpg','EVENT MERCHANDISE IN CONTEXT')}${pic('images/carousel/marvelous-designer-summit-02.jpg','ON-SITE BRAND EXPERIENCE')}</div></section>
      <section>${heading('03 / EVENT RECORD','From the proposed idea to the live event.')}
      ${film('9rCrYUGnCJA','EVENT RECAP')}
      </section>`
  };
})();
