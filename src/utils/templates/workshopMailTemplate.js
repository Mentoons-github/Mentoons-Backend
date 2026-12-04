const MENTOONS_LOGO_URL =
  "https://mentoons-website.s3.ap-northeast-1.amazonaws.com/logo/ec9141ccd046aff5a1ffb4fe60f79316.png";

const EMAIL_CIDS = {
  logo: "mentoons-logo",
  workshopLogo: "workshop-logo",
  banner: "workshop-banner",
  qr: "workshop-join-qr",
};

const WORKSHOP_MAIL_INFO = {
  Hasyaras: {
    title: "Laughter Workshop",
    color: "#e63b2e",
    logo: "/assets/workshopv2/new/hasyaras-04.png",
    banners: {
      "6-12":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786443814592-874ddf60-1437-4372-8ce3-052546933894.png",
      "13-19":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786443527388-23588795-06d2-4312-a2ee-8272b9a01543.png",
    },
    ages: {
      "6-12": {
        intro:
          "A session full of giggles where your child discovers that being funny is a skill they can practise and be proud of.",
        highlights: [
          "Laughter warm-up games to break the ice",
          "Inventing a silly character with their own catchphrase",
          "Sketching a short comic strip that ends with a punchline",
          "Sharing jokes with the group in a safe, cheering space",
        ],
        takeHome:
          "Their own finished comic strip and a little more courage to speak up.",
      },
      "13-19": {
        intro:
          "A relaxed space where teens use humour to make sense of everyday pressure and talk about how they really feel.",
        highlights: [
          "Naming feelings through funny scenarios and role-play",
          "Turning a stressful moment into a comic panel",
          "Open group chats on exam, social and family stress",
          "Quick tools to reset focus when things feel heavy",
        ],
        takeHome:
          "Practical ways to handle stress and a lighter way of looking at tough days.",
      },
    },
  },
  "Instant Katha": {
    title: "Story Telling Workshop",
    color: "#1f5fff",
    logo: "/assets/workshopv2/new/instant katha-05.png",
    banners: {
      "6-12":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786444152653-34e90b5f-5d0b-406f-9f34-83a81bd465fa.png",
      "13-19":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786444047514-4a892f42-a5f2-44e6-882c-fe49dfd50e06.png",
    },
    ages: {
      "6-12": {
        intro:
          "Your child gets to be the storyteller. No script, no right answers, just imagination let loose.",
        highlights: [
          "Picture prompts and story dice to spark ideas",
          "Building a hero, a problem and a surprise twist",
          "Retelling favourite tales from Indian mythology in their own words",
          "Telling their story out loud to a friendly audience",
        ],
        takeHome:
          "A story they created themselves and the confidence to tell it.",
      },
      "13-19": {
        intro:
          "Teens learn how a great story is built, and how to hold a room while telling it.",
        highlights: [
          "Story structure: hooks, conflict and endings that land",
          "Fast improvised storytelling rounds",
          "Voice, pace and body-language practice",
          "Peer feedback in a supportive circle",
        ],
        takeHome:
          "Sharper speaking skills for class presentations, interviews and beyond.",
      },
    },
  },
  Kalakriti: {
    title: "Art, Paint & DIY Workshop",
    color: "#f26a1b",
    logo: "/assets/workshopv2/new/kalakrithi.png",
    banners: {
      "6-12":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786444426730-a38339a0-6e21-49ed-84f4-b8dc5c6b3b5f.png",
      "13-19":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786444469493-2e44199e-eb57-49a5-8122-faf79378b428.png",
    },
    ages: {
      "6-12": {
        intro: "Screens off, hands busy, colours everywhere.",
        highlights: [
          "Painting with brushes, sponges and fun textures",
          "Paper folding, cutting and DIY crafts",
          "Mindful colouring to settle busy minds",
          "Easy screen-free activity ideas to try at home",
        ],
        takeHome:
          "A handmade creation to keep and new offline hobbies for the whole family.",
      },
      "13-19": {
        intro: "Art as a reset button for calmer, more focused minds.",
        highlights: [
          "Expressive painting to let go of stress",
          "DIY projects using everyday materials",
          "Drawing-based focus exercises",
          "Building a healthier balance with phones and screens",
        ],
        takeHome: "A finished art piece and simple habits to stay focused.",
      },
    },
  },
  Swar: {
    title: "Music Workshop",
    color: "#2bb673",
    logo: "/assets/workshopv2/new/Swar2.png",
    banners: {
      "6-12":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786444566541-469d0dd1-a797-4b12-952f-0260053a08ce.png",
      "13-19":
        "https://mentoons-products.s3.ap-northeast-1.amazonaws.com/uploads/OpinionJournal/1786444917654-f45a7324-3f72-417c-8764-9674456ed010.png",
    },
    ages: {
      "6-12": {
        intro:
          "Kids find their voice, quite literally, through songs, rhythm and play.",
        highlights: [
          "Fun vocal warm-ups and breathing games",
          "Clapping and rhythm circles",
          "Songs inspired by traditional stories",
          "Singing together as one big group",
        ],
        takeHome: "Joy in music and the confidence to sing out loud.",
      },
      "13-19": {
        intro: "Music becomes a way for teens to unwind, focus and connect.",
        highlights: [
          "Breathing and vocal techniques",
          "Rhythm and beat-making exercises",
          "Group singing and jamming sessions",
          "Using music to calm down and refocus",
        ],
        takeHome:
          "A go-to tool for relaxing and more confidence in front of others.",
      },
    },
  },
  "Comic Making": {
    title: "Comic Making Workshop",
    color: "#e6a117",
    logo: "/assets/v3/workshops/comic.png",
    banners: {
      "6-12": "/assets/v3/workshops/comic_making.jpeg",
      "13-19": "/assets/v3/workshops/comic_making.jpeg",
    },
    ages: {
      "6-12": {
        intro:
          "Your child becomes a comic creator, from the very first doodle to a finished page.",
        highlights: [
          "Designing an original character",
          "Planning a story in simple panels",
          "Speech bubbles, sound effects and action lines",
          "Colouring and finishing their comic",
        ],
        takeHome: "Their very own comic page to show off at home.",
      },
      "13-19": {
        intro: "Teens learn the real craft behind the comics they love.",
        highlights: [
          "Developing characters with depth",
          "Writing a short script and story arc",
          "Panel layouts and visual pacing",
          "Inking and illustrating a full page",
        ],
        takeHome:
          "A complete comic page and a creative process they can keep using.",
      },
    },
  },
};

const AGE_LABELS = {
  "6-12": "Ages 6–12",
  "13-19": "Ages 13–19",
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const getWorkshopMailInfo = (workshop, ageGroup) => {
  if (typeof workshop !== "string" || typeof ageGroup !== "string") return null;
  const base = WORKSHOP_MAIL_INFO[workshop];
  const ageKey = ageGroup.replace(/[–—]/g, "-").replace(/\s/g, "");
  if (!base || !base.ages[ageKey]) return null;
  return {
    name: workshop,
    ageKey,
    ageLabel: AGE_LABELS[ageKey],
    title: base.title,
    color: base.color,
    logo: base.logo,
    banner: base.banners[ageKey],
    ...base.ages[ageKey],
  };
};

// joinUrl should be the full /book-slot link, e.g.
// https://mentoons.com/book-slot?workshop=Hasyaras&age=6-12
const getWorkshopDetailsEmailTemplate = (name, info, joinUrl, images = {}) => {
  const year = new Date().getFullYear();
  const color = info.color;
  const safeName = escapeHtml(name);
  const safeWorkshop = escapeHtml(info.name);
  const safeJoinUrl = escapeHtml(joinUrl);

  const headerLogo = images.logo
    ? `<img src="cid:${EMAIL_CIDS.logo}" alt="Mentoons" width="180" style="width: 180px; max-width: 180px; height: auto; display: block; margin: 0 auto; border: 0;">`
    : `<p style="margin: 0; color: #ffffff; font-size: 34px; font-weight: 900; letter-spacing: 2px;">MENTOONS</p>`;

  const workshopLogoCell = images.workshopLogo
    ? `<td width="96" style="width: 96px; padding: 0 18px 0 0; vertical-align: middle;">
         <img src="cid:${EMAIL_CIDS.workshopLogo}" alt="${safeWorkshop}" width="96" height="96" style="width: 96px; height: 96px; display: block; background-color: #ffffff; border: 3px solid #1f1308; border-radius: 14px; object-fit: contain;">
       </td>`
    : "";

  const bannerRow = images.banner
    ? `<tr>
         <td style="padding: 0; background-color: #ffffff; border-bottom: 3px solid #1f1308;">
           <img src="cid:${EMAIL_CIDS.banner}" alt="${safeWorkshop} for ${escapeHtml(info.ageLabel)}" width="516" style="width: 100%; max-width: 516px; height: auto; display: block; border: 0;">
         </td>
       </tr>`
    : "";

  const highlightsHtml = info.highlights
    .map(
      (h, i) => `
        <tr>
          <td width="34" style="width: 34px; padding: 0 0 12px; vertical-align: top;">
            <div style="width: 26px; height: 26px; line-height: 26px; text-align: center; background-color: ${color}; color: #ffffff; font-size: 13px; font-weight: bold; border-radius: 50%;">${i + 1}</div>
          </td>
          <td style="padding: 3px 0 12px; color: #444444; font-size: 15px; line-height: 1.5; vertical-align: top;">${escapeHtml(h)}</td>
        </tr>`,
    )
    .join("");

  // QR image is wrapped in a link so it is also clickable on desktop
  const qrBlock = images.qr
    ? `<a href="${safeJoinUrl}" target="_blank" style="text-decoration: none; display: block;">
         <img src="cid:${EMAIL_CIDS.qr}" alt="QR code to book a slot for ${safeWorkshop}" width="180" height="180" style="width: 180px; height: 180px; display: block; margin: 0 auto; background-color: #ffffff; padding: 10px; border: 3px solid #1f1308; border-radius: 12px;">
       </a>
       <p style="margin: 12px 0 18px; color: #1f1308; font-size: 15px; font-weight: bold;">Scan with your phone camera to book your slot</p>
       <p style="margin: 0 0 14px; color: #999999; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">or</p>`
    : "";

  return {
    html: `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Book your slot for ${safeWorkshop} - Mentoons</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #fff8f0;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 40px 20px;">
            <table role="presentation" style="max-width: 600px; width: 100%; margin: 0 auto; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(255, 140, 0, 0.15);">
              <tr>
                <td style="padding: 36px 40px 28px; text-align: center; background: #FF8C00; background: linear-gradient(135deg, #FF8C00 0%, #FFA500 50%, #FFD700 100%); border-radius: 8px 8px 0 0;">
                  ${headerLogo}
                  <p style="margin: 16px 0 0; color: #ffffff; font-size: 14px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">Workshops by Mentoons</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 36px 40px 8px;">
                  <p style="margin: 0 0 16px; color: #333333; font-size: 16px; line-height: 1.6;">
                    Hi <strong style="color: #FF8C00;">${safeName}</strong>,
                  </p>
                  <p style="margin: 0 0 24px; color: #555555; font-size: 15px; line-height: 1.8;">
                    Thanks for asking about <strong style="color: ${color};">${safeWorkshop}</strong>! Here's a sneak peek at what a session looks like, and how you can book a slot.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 0 40px;">
                  <table role="presentation" style="width: 100%; border-collapse: separate; border: 3px solid #1f1308; border-radius: 12px; overflow: hidden;">
                    <tr>
                      <td style="padding: 18px; background-color: ${color}; border-bottom: 3px solid #1f1308;">
                        <table role="presentation" style="width: 100%; border-collapse: collapse;">
                          <tr>
                            ${workshopLogoCell}
                            <td style="vertical-align: middle;">
                              <p style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 900; line-height: 1.1;">${safeWorkshop}</p>
                              <p style="margin: 4px 0 0; color: #ffffff; font-size: 15px; line-height: 1.4;">${escapeHtml(info.title)}</p>
                              <span style="display: inline-block; margin-top: 10px; padding: 4px 12px; background-color: #ffffff; color: #1f1308; font-size: 12px; font-weight: bold; border: 2px solid #1f1308; border-radius: 999px;">${escapeHtml(info.ageLabel)}</span>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                    ${bannerRow}
                    <tr>
                      <td style="padding: 24px;">
                        <p style="margin: 0 0 22px; color: #333333; font-size: 17px; font-weight: bold; line-height: 1.5;">${escapeHtml(info.intro)}</p>
                        <p style="margin: 0 0 14px; color: #1f1308; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px;">Inside a session</p>
                        <table role="presentation" style="width: 100%; border-collapse: collapse;">
                          ${highlightsHtml}
                        </table>
                        <table role="presentation" style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                          <tr>
                            <td style="padding: 16px 18px; background-color: #fff8e1; border: 2px dashed ${color}; border-radius: 10px;">
                              <p style="margin: 0 0 6px; color: ${color}; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px;">🎁 What they take home</p>
                              <p style="margin: 0; color: #444444; font-size: 15px; line-height: 1.6;">${escapeHtml(info.takeHome)}</p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td style="padding: 36px 40px 10px; text-align: center;">
                  <p style="margin: 0 0 6px; color: #1f1308; font-size: 22px; font-weight: 900;">Ready to book your slot?</p>
                  <p style="margin: 0 0 20px; color: #666666; font-size: 14px; line-height: 1.6;">Seats are limited so every child gets personal attention.</p>
                  ${qrBlock}
                  <a href="${safeJoinUrl}" target="_blank" style="display: inline-block; padding: 14px 34px; background-color: #ffd23f; color: #1f1308; font-size: 16px; font-weight: bold; text-decoration: none; border: 3px solid #1f1308; border-radius: 10px;">Book slot for ${safeWorkshop} →</a>
                  <p style="margin: 14px 0 0; color: #999999; font-size: 12px; line-height: 1.5; word-break: break-all;">${safeJoinUrl}</p>
                </td>
              </tr>
              <tr>
                <td style="padding: 24px 40px 36px;">
                  <p style="margin: 0; color: #555555; font-size: 15px; line-height: 1.6;">
                    Every Mentoons workshop is designed and run by psychologists, so the fun always comes with real growth.<br><br>
                    See you there!<br>
                    <strong style="color: #FF8C00;">Team Mentoons</strong>
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding: 30px 40px; background: #fff8f0; background: linear-gradient(135deg, #fff8f0 0%, #ffebcd 100%); border-radius: 0 0 8px 8px; border-top: 2px solid #FFD700;">
                  <p style="margin: 0; color: #888888; font-size: 12px; line-height: 1.5; text-align: center;">
                    You received this email because you requested workshop details on Mentoons.
                  </p>
                  <p style="margin: 10px 0 0; color: #888888; font-size: 12px; line-height: 1.5; text-align: center;">
                    This is an automated email. Please do not reply to this message.
                  </p>
                  <p style="margin: 10px 0 0; color: #888888; font-size: 12px; line-height: 1.5; text-align: center;">
                    © ${year} <strong style="color: #FF8C00;">Mentoons</strong>. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
    `,
    text: `
Hi ${name},

Thanks for asking about ${info.name}! Here's a sneak peek at what a session looks like, and how you can book a slot.

${info.name.toUpperCase()} - ${info.title}
${info.ageLabel}

${info.intro}

INSIDE A SESSION
${info.highlights.map((h, i) => `${i + 1}. ${h}`).join("\n")}

WHAT THEY TAKE HOME
${info.takeHome}

READY TO BOOK YOUR SLOT?
Seats are limited so every child gets personal attention.
Book your slot here: ${joinUrl}

Every Mentoons workshop is designed and run by psychologists, so the fun always comes with real growth.

See you there!
Team Mentoons

---
You received this email because you requested workshop details on Mentoons.
This is an automated email. Please do not reply to this message.
© ${year} Mentoons. All rights reserved.
  `.trim(),
  };
};

module.exports = {
  getWorkshopDetailsEmailTemplate,
  getWorkshopMailInfo,
  MENTOONS_LOGO_URL,
  EMAIL_CIDS,
};
