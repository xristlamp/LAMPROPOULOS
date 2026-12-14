# Game Jam «Η νυχτερινή πτήση» → κομμάτι JS για το pylab.js + λύσεις/starters (JSON) για τα τεστ
# py tools/jam/jamlesson.py → γράφει στο tools/jam/out/: jam_block.js (μπαίνει ολόκληρο στο ex: [...] του μαθήματος "nf"
# στο pylab.js), jam_sol.json (λύση + starter κάθε βήματος, για τα τεστ στον browser) και steps/sNN.py, tNN.py
import json, os
from jamgen import SOL, ST, HERE

OUT = os.path.join(HERE, "out")
os.makedirs(os.path.join(OUT, "steps"), exist_ok=True)

EX = []


def ex(**k):
    EX.append(k)


SPACE34 = 'nfEvery(1, 2000, 34, "SPACE")'

ex(id="nf_01", tag="Ζέσταμα", title="Νύχτα πάνω από την πόλη",
   desc="Καλώς ήρθες στο Game Jam! Σε 10 βήματα φτιάχνεις ένα δικό σου παιχνίδι: ο Άγιος Βασίλης πετά τη νύχτα πάνω από την πόλη και ρίχνει δώρα μέσα στις καμινάδες. Κάθε βήμα ξεκινά από τη λύση του προηγούμενου. Πρώτα το σκηνικό. 1. Άνοιξε παράθυρο W × H (640 × 480) με τίτλο «Η νυχτερινή πτήση». 2. Βάψε τον ουρανό NIGHT και ζωγράφισε το φεγγάρι: κύκλο MOON με κέντρο (540, 80) και ακτίνα 40. 3. Με ένα for πάνω στη λίστα STARS ζωγράφισε 12 αστέρια, λευκούς κύκλους με ακτίνα 2. 4. Κάτω κάτω το χιόνι: ορθογώνιο SNOW στο (0, GROUND), με πλάτος W και ύψος H - GROUND. 🎁 Μπόνους: για μισοφέγγαρο, ζωγράφισε πάνω στο φεγγάρι έναν κύκλο NIGHT με κέντρο (525, 70) και ακτίνα 35.",
   ex="Σκούρο μπλε ουρανός με 12 μικρά αστέρια και ένα φεγγάρι πάνω δεξιά.\nΚάτω κάτω μια λευκή λωρίδα χιόνι.",
   hint="screen = pygame.display.set_mode((W, H)) και pygame.display.set_caption(\"Η νυχτερινή πτήση\"). Στη σχεδίαση: screen.fill(NIGHT), pygame.draw.circle(screen, MOON, (540, 80), 40), μετά for (sx, sy) in STARS: pygame.draw.circle(screen, WHITE, (sx, sy), 2), και στο τέλος pygame.draw.rect(screen, SNOW, (0, GROUND, W, H - GROUND))",
   tests='''[{ name: "η νυχτερινή πόλη", frames: 8, quitAt: 4,
          expect: function (g) {
          var m = g.find(-1, "circle", NF.MOON, 3), st = g.all(-1, "circle", NF.W, 3).filter(function (o) { return o.rad === 2; });
          var pos = st.map(function (o) { return o.p.join(); }), miss = NF.STARS.filter(function (s) { return pos.indexOf(s.join()) < 0; });
          return [(g.size || []).join("x") !== "640x480" && "Το παράθυρο θέλει μέγεθος (W, H), δηλαδή 640 × 480.",
                  g.caption.trim() !== "Η νυχτερινή πτήση" && "Ο τίτλος θέλει να είναι «Η νυχτερινή πτήση», είναι «" + g.caption + "».",
                  !near(g.bg(-1), NF.NIGHT, 3) && "Ο ουρανός θέλει screen.fill(NIGHT).",
                  !m && "Λείπει το φεγγάρι: pygame.draw.circle(screen, MOON, (540, 80), 40).",
                  m && (m.p.join() !== "540,80" || m.rad !== 40) && "Το φεγγάρι θέλει κέντρο (540, 80) και ακτίνα 40.",
                  st.length !== 12 && "Περίμενα 12 αστέρια (λευκοί κύκλοι με ακτίνα 2), βρήκα " + st.length + ".",
                  st.length === 12 && miss.length && "Λείπει αστέρι στο (" + miss[0].join(", ") + "): ένας κύκλος για κάθε (sx, sy) της STARS.",
                  want(g, NF.SNOW, [0, 440, 640, 40], "χιόνι"),
                  !near(g.px(320, 460), NF.SNOW, 3) && "Το χιόνι δεν φαίνεται: σχεδίασέ το μετά το fill."]; } }]''',
   need='[{ re: /for\\s+.+\\s+in\\s+STARS/, msg: "Τα αστέρια θέλουν ένα for πάνω στη STARS: for (sx, sy) in STARS:" }]')

ex(id="nf_02", tag="Ζέσταμα", title="Το έλκηθρο",
   desc="Το έλκηθρο είναι ένα pygame.Rect: ορθογώνιο που θυμάται θέση και μέγεθος, και ξέρει να ελέγχει συγκρούσεις (θα το χρειαστούμε!). Πριν από τον βρόχο φτιάξε sleigh = pygame.Rect(120, 150, 60, 30). Στη σχεδίαση, μετά το χιόνι, ζωγράφισε το σώμα RED με στρογγυλές γωνίες, pygame.draw.rect(screen, RED, sleigh, border_radius=8), και από κάτω το χρυσό πέλμα GOLD στο (sleigh.x - 5, sleigh.bottom + 2) με μέγεθος 70 × 4. Όλα μετριούνται από το sleigh, για να κινούνται μαζί του. 🎁 Μπόνους: ένα σακί με δώρα πάνω στο έλκηθρο, π.χ. καφέ κύκλο στο (sleigh.x + 15, sleigh.y).",
   ex="Το σκηνικό του βήματος 1 και ένα κόκκινο έλκηθρο με χρυσό πέλμα, ακίνητο στον αέρα.",
   hint="Πριν από το while: sleigh = pygame.Rect(120, 150, 60, 30). Στη σχεδίαση, μετά το χιόνι: pygame.draw.rect(screen, RED, sleigh, border_radius=8) και pygame.draw.rect(screen, GOLD, (sleigh.x - 5, sleigh.bottom + 2, 70, 4))",
   tests='''[{ name: "το έλκηθρο", frames: 8, quitAt: 4,
          expect: function (g) {
          var b = rectOf(g, -1, NF.RED), r = rectOf(g, -1, NF.GOLD);
          return [!b && "Λείπει το κόκκινο έλκηθρο: pygame.draw.rect(screen, RED, sleigh, border_radius=8).",
                  b && b.join() !== "120,150,60,30" && "Το έλκηθρο θέλει Rect(120, 150, 60, 30), είναι (" + b.join(", ") + ").",
                  !r && "Λείπει το χρυσό πέλμα GOLD κάτω από το έλκηθρο.",
                  r && r.join() !== "115,182,70,4" && "Το πέλμα θέλει (sleigh.x - 5, sleigh.bottom + 2, 70, 4), δηλαδή (115, 182, 70, 4). Είναι (" + r.join(", ") + ").",
                  b && !near(g.px(150, 165), NF.RED, 3) && "Το έλκηθρο δεν φαίνεται: σχεδίασέ το μετά τον ουρανό και το χιόνι.",
                  !near(g.bg(-1), NF.NIGHT, 3) && "Κράτα τον ουρανό του βήματος 1 (screen.fill(NIGHT))."]; } }]''',
   need='[{ re: /sleigh\\s*=\\s*pygame\\.Rect\\s*\\(/, msg: "Το έλκηθρο θέλει sleigh = pygame.Rect(120, 150, 60, 30)." }]')

ex(id="nf_03", tag="Άσκηση", title="Βαρύτητα και Space",
   desc="Ώρα για φυσική! Το y είναι η θέση του έλκηθρου (με δεκαδικά) και το vy η ταχύτητά του, θετική προς τα κάτω. Στην ενημέρωση, σε κάθε καρέ: vy += GRAVITY (η γη τραβάει), y += vy (κίνηση), αν y < 0 τότε y = 0 και vy = 0 (ταβάνι), και στο τέλος sleigh.y = int(y). Για την ώρα, όταν sleigh.bottom > GROUND, το έλκηθρο κάθεται στο χιόνι: sleigh.bottom = GROUND, y = sleigh.y, vy = 0. Στα συμβάντα: KEYDOWN με K_SPACE κάνει vy = JUMP, ένα τίναγμα προς τα πάνω. Η ενημέρωση μπαίνει μέσα στο if not game_over: (θα το χρειαστούμε στο βήμα 9).",
   ex="Το έλκηθρο πέφτει όλο και πιο γρήγορα, ώσπου κάθεται στο χιόνι.\nΜε κάθε Space τινάζεται προς τα πάνω. Με πολλά Space φτάνει ως το ταβάνι, αλλά δεν βγαίνει από το παράθυρο.",
   hint="Στα συμβάντα: elif event.type == pygame.KEYDOWN: και μέσα if event.key == pygame.K_SPACE: vy = JUMP. Στην ενημέρωση: vy += GRAVITY, y += vy, if y < 0: y = 0 και vy = 0, sleigh.y = int(y). Μετά: if sleigh.bottom > GROUND: sleigh.bottom = GROUND, y = sleigh.y, vy = 0",
   tests='''[{ name: "πτώση χωρίς Space", frames: 45,
          expect: function (g) {
          var y = nfYs(g);
          if (y.indexOf(null) >= 0) return ["Δεν βρήκα το κόκκινο έλκηθρο σε κάθε καρέ."];
          var d1 = y[5] - y[4], d2 = y[25] - y[24];
          return [Math.abs(y[0] - 150) > 2 && "Το έλκηθρο θέλει να ξεκινά από y = 150, βρήκα " + y[0] + ".",
                  !(y[25] > y[5]) && "Χωρίς Space το έλκηθρο θέλει να πέφτει (το y να μεγαλώνει): vy += GRAVITY και y += vy.",
                  y[25] > y[5] && !(d2 > d1 + 3) && "Η πτώση θέλει να επιταχύνεται: σε κάθε καρέ πρώτα vy += GRAVITY και μετά y += vy.",
                  Math.max.apply(null, y) > 410 && "Το έλκηθρο μπήκε μέσα στο χιόνι: όταν sleigh.bottom > GROUND, sleigh.bottom = GROUND.",
                  y[y.length - 1] !== 410 && Math.max.apply(null, y) <= 410 && "Στο τέλος το έλκηθρο θέλει να κάθεται στο χιόνι (y = 410), βρήκα y = " + y[y.length - 1] + "."]; } },
                  { name: "ένα Space", frames: 40, keys: [[20, "tap", "SPACE"]],
          expect: function (g) {
          var y = nfYs(g);
          return [!(y[23] < y[18] - 8) && "Πάτησα Space στο καρέ 20, αλλά το έλκηθρο δεν τινάχτηκε προς τα πάνω: στο KEYDOWN με K_SPACE, vy = JUMP."]; } },
                  { name: "πολλά Space: ταβάνι", frames: 120, keys: nfEvery(1, 120, 4, "SPACE"),
          expect: function (g) {
          var y = nfYs(g), lo = Math.min.apply(null, y);
          return [lo < 0 && "Το έλκηθρο βγήκε από πάνω (y = " + lo + "): αν y < 0, θέλει y = 0 και vy = 0.",
                  lo > 0 && "Με πολλά Space το έλκηθρο θέλει να φτάνει ως το ταβάνι (y = 0)."]; } }]''',
   need='[{ re: /KEYDOWN/, msg: "Το Space θέλει συμβάν pygame.KEYDOWN." }, { re: /GRAVITY/, msg: "Η βαρύτητα θέλει vy += GRAVITY." }]')

ex(id="nf_04", tag="Άσκηση", title="Η πόλη κυλάει από κάτω",
   desc="Το έλκηθρο μένει στο x = 120 και η πόλη περνά από κάτω του, όπως σε κάθε side-scroller. Έτοιμα: η make_houses() που φτιάχνει 4 σπίτια (Rect) ανά 180 pixel, η chimney_of(house) που δίνει την καμινάδα ενός σπιτιού, η draw_house(house) και η ταχύτητα speed. Εσύ: 1. Στην ενημέρωση, για κάθε σπίτι: house.x -= speed. 2. Όταν ένα σπίτι βγει αριστερά (house.right < 0), ξαναμπαίνει δεξιά, πίσω από το τελευταίο: house.x += 4 * 180, με τυχαίο ύψος house.height = random.choice([80, 110, 140]), και house.bottom = GROUND για να πατά στο χιόνι. 3. Στη σχεδίαση, πριν από το χιόνι: draw_house(house) για κάθε σπίτι.",
   ex="Σπίτια με στέγες, καμινάδες και φωτισμένα παράθυρα περνούν συνέχεια από δεξιά προς τα αριστερά, με διαφορετικά ύψη.",
   hint="for house in houses: house.x -= speed, και μέσα στο for: if house.right < 0: house.x += 4 * 180, house.height = random.choice([80, 110, 140]), house.bottom = GROUND. Στη σχεδίαση, πριν από το χιόνι: for house in houses: draw_house(house)",
   tests='''[{ name: "300 καρέ πόλης", frames: 300, setup: "import random as _r\\n_r.choice = lambda s: 110\\n",
          expect: function (g) {
          var a = nfBricks(g, 1), b = nfBricks(g, 2), z = nfBricks(g, -1);
          if (a.length !== 4) return ["Περίμενα 4 σπίτια (draw_house για κάθε σπίτι της houses), βρήκα " + a.length + "."];
          var moved = a.every(function (r, i) { return b[i] && b[i][0] === r[0] - 3; });
          return [!moved && "Σε κάθε καρέ κάθε σπίτι θέλει να πηγαίνει speed = 3 pixel αριστερά: house.x -= speed.",
                  z.length !== 4 && "Μετά από 300 καρέ περίμενα πάλι 4 σπίτια, βρήκα " + z.length + ".",
                  z.some(function (r) { return r[0] + r[2] < -3; }) && "Ένα σπίτι βγήκε αριστερά και δεν ξαναμπήκε: όταν house.right < 0, θέλει house.x += 4 * 180.",
                  !z.some(function (r) { return r[3] === 110; }) && "Τα σπίτια που ξαναμπαίνουν θέλουν τυχαίο ύψος: house.height = random.choice([80, 110, 140]).",
                  z.some(function (r) { return r[1] + r[3] !== 440; }) && "Τα σπίτια θέλουν να πατάνε στο χιόνι: house.bottom = GROUND.",
                  !near(g.px(320, 460), NF.SNOW, 3) && "Το χιόνι θέλει να σχεδιάζεται μετά τα σπίτια."]; } }]''',
   need='[{ re: /random\\.choice\\s*\\(/, msg: "Το νέο ύψος θέλει random.choice([80, 110, 140])." }]')

ex(id="nf_05", tag="Άσκηση", title="Ρίψη δώρων",
   desc="Τα δώρα είναι Rect σε μια λίστα gifts. 1. Στα συμβάντα: με ↓ (KEYDOWN με K_DOWN), αν πέφτουν λιγότερα από MAX_GIFTS δώρα, πρόσθεσε ένα: gifts.append(pygame.Rect(sleigh.centerx - 8, sleigh.bottom, 16, 16)). 2. Στην ενημέρωση: κάθε δώρο πέφτει 5 pixel (gift.y += 5), κι όταν φτάσει στο χιόνι (gift.bottom > GROUND), gifts.remove(gift). Προσοχή: όταν βγάζεις στοιχεία από μια λίστα, κάνε το for πάνω σε αντίγραφό της: for gift in gifts[:]. 3. Στη σχεδίαση, μετά το χιόνι: draw_gift(gift) για κάθε δώρο. Τα δώρα περνούν ακόμα μέσα από τα σπίτια: αυτό το φτιάχνουμε στο επόμενο βήμα. Για να δοκιμάσεις, κράτα το έλκηθρο ψηλά με το Space.",
   ex="Με το ↓ ένα πράσινο δώρο με λευκή κορδέλα πέφτει από το έλκηθρο ως το χιόνι και χάνεται. Το πολύ 2 δώρα πέφτουν μαζί.",
   hint="Στα συμβάντα, κάτω από το if του Space: elif event.key == pygame.K_DOWN and len(gifts) < MAX_GIFTS: gifts.append(pygame.Rect(sleigh.centerx - 8, sleigh.bottom, 16, 16)). Στην ενημέρωση: for gift in gifts[:]: gift.y += 5, if gift.bottom > GROUND: gifts.remove(gift). Στη σχεδίαση: for gift in gifts: draw_gift(gift)",
   tests='''[{ name: "ένα δώρο", frames: 90, keys: nfEvery(1, 90, 34, "SPACE").concat([[10, "tap", "DOWN"]]),
          expect: function (g) {
          var gs = nfGifts(g), first = 0, n;
          for (n = 0; n < gs.length; n++) if (gs[n].length) { first = n + 1; break; }
          if (!first) return ["Πάτησα ↓ στο καρέ 10, αλλά δεν είδα δώρο (πράσινο ορθογώνιο GIFT, με draw_gift)."];
          var a1 = gs[first - 1][0], a2 = gs[first] && gs[first][0], y9 = nfY(g, 9), y10 = nfY(g, 10);
          var lo = Math.min(y9, y10) + 30 - 2, hi = Math.max(y9, y10) + 30 + 12;
          return [first > 11 && "Πάτησα ↓ στο καρέ 10, αλλά το δώρο φάνηκε στο καρέ " + first + ".",
                  (a1[0] !== 142 || a1[2] !== 16 || a1[3] !== 16) && "Το δώρο θέλει Rect(sleigh.centerx - 8, sleigh.bottom, 16, 16): x = 142, μέγεθος 16 × 16. Βρήκα (" + a1.join(", ") + ").",
                  (a1[1] < lo || a1[1] > hi) && "Το δώρο θέλει να ξεκινά ακριβώς κάτω από το έλκηθρο: y = sleigh.bottom.",
                  (!a2 || a2[1] - a1[1] !== 5) && "Το δώρο θέλει να πέφτει 5 pixel σε κάθε καρέ: gift.y += 5.",
                  gs.some(function (a) { return a.some(function (r) { return r[1] + r[3] > 445; }); }) && "Ένα δώρο μπήκε μέσα στο χιόνι: όταν gift.bottom > GROUND, θέλει gifts.remove(gift).",
                  gs[gs.length - 1].length && "Το δώρο έφτασε στο χιόνι, αλλά δεν βγήκε από τη λίστα."]; } },
                  { name: "πολλά ↓ μαζί", frames: 30, keys: nfEvery(1, 30, 34, "SPACE").concat(nfEvery(10, 20, 2, "DOWN")),
          expect: function (g) {
          var most = Math.max.apply(null, nfGifts(g).map(function (a) { return a.length; }));
          return [most > 2 && "Πάτησα ↓ 6 φορές και έπεφταν " + most + " δώρα μαζί: θέλει len(gifts) < MAX_GIFTS στο if.",
                  most < 2 && "Πάτησα ↓ 6 φορές γρήγορα: περίμενα να πέφτουν 2 δώρα μαζί (MAX_GIFTS), είδα " + most + "."]; } }]''',
   need='[{ re: /K_DOWN/, msg: "Η ρίψη θέλει το πλήκτρο pygame.K_DOWN." }]')

ex(id="nf_06", tag="Άσκηση", title="Μέσα στην καμινάδα!",
   desc="Ο στόχος του παιχνιδιού! Η λίστα chimneys (έτοιμη) έχει τις καμινάδες αυτού του καρέ. Το gift.collidelist(chimneys) δίνει τη θέση της καμινάδας που ακουμπά το δώρο, ή -1 αν δεν ακουμπά καμία. 1. score = 0 πριν από τον βρόχο. 2. Στο for των δώρων, μετά το gift.y += 5: αν το δώρο ακουμπά καμινάδα, score += 1 και gifts.remove(gift). Αλλιώς (elif), αν ακουμπά σπίτι (gift.collidelist(houses) != -1) ή το χιόνι, φεύγει χωρίς πόντο. 3. Γράψε «Δώρα: N» στο (10, 10): screen.blit(font.render(f\"Δώρα: {score}\", True, WHITE), (10, 10)). Δοκίμασε: Space για ύψος, ↓ λίγο πριν περάσει η καμινάδα από κάτω.",
   ex="Όταν ένα δώρο πέφτει μέσα σε καμινάδα χάνεται, και το «Δώρα: N» πάνω αριστερά ανεβαίνει. Όσα πέφτουν σε στέγη ή στο χιόνι χάνονται χωρίς πόντο.",
   hint="for gift in gifts[:]: gift.y += 5, if gift.collidelist(chimneys) != -1: score += 1 και gifts.remove(gift), elif gift.collidelist(houses) != -1 or gift.bottom > GROUND: gifts.remove(gift)",
   tests='''[{ name: "βροχή από δώρα", frames: 600, setup: "import random as _r\\n_r.choice = lambda s: 110\\n", keys: nfEvery(1, 600, 34, "SPACE").concat(nfEvery(5, 600, 3, "DOWN")),
          expect: function (g) {
          var sc = nfNum(g, -1, "Δώρα");
          return [sc == null && "Λείπει το «Δώρα: N» πάνω αριστερά (font.render και screen.blit).",
                  sc != null && sc < 3 && "Έριξα δώρα πάνω από πολλές καμινάδες, αλλά το σκορ έμεινε " + sc + ": αν gift.collidelist(chimneys) != -1, score += 1.",
                  nfThrough(g)]; } },
                  { name: "χωρίς δώρα", frames: 60, keys: nfEvery(1, 60, 34, "SPACE"),
          expect: function (g) {
          var sc = nfNum(g, -1, "Δώρα");
          return [sc !== 0 && "Δεν έριξα κανένα δώρο: περίμενα «Δώρα: 0», βρήκα «" + g.texts(-1).join(" | ") + "»."]; } }]''',
   need='[{ re: /collidelist\\s*\\(\\s*chimneys|colliderect\\s*\\(/, msg: "Η καμινάδα θέλει gift.collidelist(chimneys) != -1." }]')

ex(id="nf_07", tag="Άσκηση", title="Τρακάρισμα και ζωές",
   desc="Τώρα το έλκηθρο μπορεί να τρακάρει. 1. lives = 3 πριν από τον βρόχο. 2. Στην ενημέρωση, στη θέση του παλιού «κάθεται στο χιόνι» (το έχουμε σβήσει): αν sleigh.bottom > GROUND ή αν το έλκηθρο ακουμπά σπίτι ή καμινάδα, τότε lives -= 1 και το έλκηθρο ξεκινά πάλι ψηλά: y = 60, vy = 0 και sleigh.y = y. Η houses + chimneys είναι μία λίστα με όλα τα σπίτια και όλες τις καμινάδες, άρα αρκεί ένα sleigh.collidelist(houses + chimneys) != -1. 3. Γράψε «Ζωές: N» στο (W - 110, 10).",
   ex="Αν δεν πατάς Space, το έλκηθρο πέφτει πάνω σε μια καμινάδα, οι ζωές γίνονται 2 και το έλκηθρο ξαναβγαίνει ψηλά.\n(Οι ζωές προς το παρόν πέφτουν και κάτω από το 0. Το φτιάχνουμε στο βήμα 9.)",
   hint="Μετά το for των δώρων: if sleigh.bottom > GROUND or sleigh.collidelist(houses + chimneys) != -1: lives -= 1, y = 60, vy = 0, sleigh.y = y. Στη σχεδίαση: screen.blit(font.render(f\"Ζωές: {lives}\", True, WHITE), (W - 110, 10))",
   tests='''[{ name: "χωρίς Space: τρία τρακαρίσματα", frames: 100, setup: "import random as _r\\n_r.choice = lambda s: 110\\n",
          expect: function (g) {
          var y = nfYs(g), L = [], n, crash = 0;
          for (n = 1; n <= g.frames; n++) L.push(nfNum(g, n, "Ζωές"));
          for (n = 1; n < y.length; n++) if (y[n] != null && y[n - 1] != null && y[n] < y[n - 1] - 40) { crash = n + 1; break; }
          return [L[0] !== 3 && "Λείπει το «Ζωές: 3» πάνω δεξιά στην αρχή.",
                  !crash && "Το έλκηθρο έπεσε χωρίς Space, αλλά δεν τρακάρισε: όταν ακουμπά χιόνι, σπίτι ή καμινάδα, θέλει lives -= 1 και y = 60.",
                  crash && Math.abs(y[crash - 1] - 60) > 8 && "Μετά το τρακάρισμα το έλκηθρο θέλει να ξεκινά από y = 60, βρήκα " + y[crash - 1] + ".",
                  crash && L[0] === 3 && L[crash - 1] !== 2 && "Μετά το πρώτο τρακάρισμα περίμενα «Ζωές: 2», βρήκα «Ζωές: " + L[crash - 1] + "».",
                  crash && L[L.length - 1] !== 0 && "Σε 100 καρέ χωρίς Space το έλκηθρο πέφτει 3 φορές σε καμινάδες και σπίτια: περίμενα «Ζωές: 0», βρήκα «Ζωές: " + L[L.length - 1] + "». Μέτρα και τα σπίτια και τις καμινάδες: sleigh.collidelist(houses + chimneys).",
                  Math.max.apply(null, y) > 412 && "Το έλκηθρο μπήκε μέσα στο χιόνι."]; } },
                  { name: "με Space: καμία ζημιά", frames: 300, setup: "import random as _r\\n_r.choice = lambda s: 110\\n", keys: nfEvery(1, 300, 34, "SPACE"),
          expect: function (g) {
          var l = nfNum(g, -1, "Ζωές");
          return [l == null && "Λείπει το «Ζωές: N» πάνω δεξιά.", l != null && l !== 3 && "Το έλκηθρο πετούσε ψηλά, πάνω από τα σπίτια, κι όμως οι ζωές έγιναν " + l + ". Τρακάρισμα είναι μόνο όταν ακουμπά χιόνι, σπίτι ή καμινάδα."]; } }]''',
   need='[{ re: /lives\\s*-=\\s*1|lives\\s*=\\s*lives\\s*-\\s*1/, msg: "Στο τρακάρισμα θέλει lives -= 1." }]')

ex(id="nf_08", tag="Μέτριο", title="Σύννεφα καταιγίδας",
   desc="Εμπόδια στον ουρανό! Η λίστα clouds, ο μετρητής frame και η draw_cloud είναι έτοιμα. Στην ενημέρωση: 1. frame += 1, και όταν frame % 90 == 0 (κάθε 90 καρέ, δηλαδή κάθε 1,5 δευτερόλεπτο), νέο σύννεφο: clouds.append(pygame.Rect(W, random.randint(30, 200), 80, 40)). Ξεκινά ακριβώς έξω από τη δεξιά άκρη, σε τυχαίο ύψος. 2. Για κάθε σύννεφο (for cloud in clouds[:]): cloud.x -= speed + 2. Αν cloud.colliderect(sleigh): lives -= 1 και το σύννεφο φεύγει, για να παίρνει μόνο μία ζωή. Αλλιώς, αν βγήκε αριστερά (cloud.right < 0), φεύγει κι αυτό.",
   ex="Γκρίζα σύννεφα έρχονται από δεξιά, πιο γρήγορα από την πόλη. Αν το έλκηθρο πέσει πάνω σε ένα, το σύννεφο χάνεται και οι ζωές μειώνονται κατά 1.",
   hint="frame += 1, if frame % 90 == 0: clouds.append(pygame.Rect(W, random.randint(30, 200), 80, 40)). Μετά for cloud in clouds[:]: cloud.x -= speed + 2, if cloud.colliderect(sleigh): lives -= 1 και clouds.remove(cloud), elif cloud.right < 0: clouds.remove(cloud)",
   tests='''[{ name: "σύννεφα στο ύψος του έλκηθρου", frames: 300, setup: "import random as _r\\n_r.choice = lambda s: 110\\n_r.randint = lambda a, b: 110\\n", keys: nfEvery(1, 300, 34, "SPACE"),
          expect: function (g) {
          var first = 0, n, c1, c2;
          for (n = 1; n <= g.frames; n++) if (nfClouds(g, n).length) { first = n; break; }
          if (!first) return ["Δεν εμφανίστηκε κανένα σύννεφο: κάθε 90 καρέ (frame % 90 == 0) θέλει clouds.append(pygame.Rect(W, random.randint(30, 200), 80, 40))."];
          c1 = nfClouds(g, first)[0]; c2 = nfClouds(g, first + 1)[0];
          var l1 = nfNum(g, 200, "Ζωές"), l2 = nfNum(g, -1, "Ζωές");
          return [Math.abs(first - 90) > 2 && "Το πρώτο σύννεφο θέλει να έρθει στο καρέ 90, ήρθε στο " + first + ".",
                  (c1[0] < 620 || c1[1] !== 110) && "Το σύννεφο θέλει να ξεκινά στο x = W, στο ύψος του random.randint(30, 200).",
                  c2 && c1[0] - c2[0] !== 5 && "Το σύννεφο θέλει να πηγαίνει speed + 2 = 5 pixel αριστερά σε κάθε καρέ, πήγε " + (c1[0] - c2[0]) + ".",
                  l1 != null && l1 < 2 && "Το πρώτο σύννεφο πήρε " + (3 - l1) + " ζωές: όταν χτυπήσει το έλκηθρο, θέλει clouds.remove(cloud), για να πάρει μόνο μία.",
                  l1 === 3 && "Το σύννεφο πέρασε πάνω από το έλκηθρο, αλλά δεν πήρε ζωή: if cloud.colliderect(sleigh): lives -= 1.",
                  l1 === 2 && l2 !== 1 && "Μετά από 2 σύννεφα περίμενα «Ζωές: 1», βρήκα «Ζωές: " + l2 + "»."]; } },
                  { name: "σύννεφα ψηλά, πάνω από το έλκηθρο", frames: 400, setup: "import random as _r\\n_r.choice = lambda s: 110\\n_r.randint = lambda a, b: 30\\n", keys: nfEvery(1, 400, 34, "SPACE"),
          expect: function (g) {
          var k = nfClouds(g, -1).length;
          return [nfNum(g, -1, "Ζωές") !== 3 && "Τα σύννεφα πέρασαν ψηλά, χωρίς να ακουμπήσουν το έλκηθρο: οι ζωές θέλουν να μείνουν 3.",
                  k > 2 && "Στο τέλος σχεδιάζονται " + k + " σύννεφα: όσα βγαίνουν αριστερά (cloud.right < 0) θέλουν clouds.remove(cloud)."]; } }]''',
   need='[{ re: /%\\s*90/, msg: "Νέο σύννεφο κάθε 90 καρέ: if frame % 90 == 0:" }]')

ex(id="nf_09", tag="Μέτριο", title="Τέλος πτήσης και ξανά",
   desc="Κάθε παιχνίδι θέλει τέλος. 1. Στο τέλος της ενημέρωσης: αν lives <= 0, game_over = True. Όλη η ενημέρωση είναι μέσα στο if not game_over:, άρα όλα παγώνουν. 2. Στη σχεδίαση, όταν game_over: «Τέλος πτήσης!» με το big, κεντραρισμένο στο (W // 2, 200), και «Πάτα R για νέα πτήση» με το font στο (W // 2, 260). Για το κέντρο: screen.blit(text, text.get_rect(center=(W // 2, 200))). 3. Στα συμβάντα, με R (K_r) και μόνο όταν game_over, όλα ξεκινούν από την αρχή: y = 150, vy = 0, houses = make_houses(), gifts = [], clouds = [], score = 0, lives = 3, game_over = False.",
   ex="Μετά το τρίτο τρακάρισμα το παιχνίδι παγώνει και γράφει «Τέλος πτήσης!». Με το R ξεκινά νέα πτήση: 3 ζωές, 0 δώρα, και η πόλη από την αρχή.",
   hint="Στην ενημέρωση, στο τέλος: if lives <= 0: game_over = True. Στη σχεδίαση: if game_over: text = big.render(\"Τέλος πτήσης!\", True, WHITE), screen.blit(text, text.get_rect(center=(W // 2, 200))), το ίδιο και για το «Πάτα R». Στα συμβάντα, κάτω από το K_DOWN: elif event.key == pygame.K_r and game_over: και μέσα όλες οι αρχικές τιμές.",
   tests='''[{ name: "τρία τρακαρίσματα", frames: 160, setup: "import random as _r\\n_r.choice = lambda s: 110\\n",
          expect: function (g) {
          var t = g.texts(-1).join(" | "), a = nfBricks(g, -2), b = nfBricks(g, -1);
          return [!/Τέλος πτήσης!/.test(t) && "Μετά από 3 τρακαρίσματα περίμενα «Τέλος πτήσης!», βρήκα «" + t + "».",
                  !/Πάτα R/.test(t) && "Λείπει το «Πάτα R για νέα πτήση».",
                  nfNum(g, -1, "Ζωές") !== 0 && "Στο τέλος περίμενα «Ζωές: 0», βρήκα «" + t + "»: όταν lives <= 0, game_over = True και όλα σταματούν.",
                  nfY(g, 130) !== nfY(g, 160) && "Μετά το τέλος το έλκηθρο κινείται ακόμα: η ενημέρωση θέλει να είναι μέσα στο if not game_over:.",
                  a.length && b.length && a[0][0] !== b[0][0] && "Μετά το τέλος η πόλη κινείται ακόμα."]; } },
                  { name: "R: νέα πτήση", frames: 160, setup: "import random as _r\\n_r.choice = lambda s: 110\\n", keys: [[140, "tap", "r"]],
          expect: function (g) {
          var t = g.texts(-1).join(" | "), y = nfY(g, 141), h = nfBricks(g, 141);
          return [/Τέλος πτήσης!/.test(t) && "Πάτησα R αλλά έμεινε το «Τέλος πτήσης!»: θέλει game_over = False.",
                  nfNum(g, -1, "Ζωές") !== 3 && "Μετά το R περίμενα «Ζωές: 3», βρήκα «" + t + "».",
                  nfNum(g, -1, "Δώρα") !== 0 && "Μετά το R περίμενα «Δώρα: 0».",
                  (y == null || Math.abs(y - 150) > 6) && "Μετά το R το έλκηθρο θέλει να ξεκινά από y = 150, βρήκα " + y + ".",
                  h.length && Math.abs(h[0][0] - 247) > 6 && "Μετά το R η πόλη θέλει να ξεκινά από την αρχή: houses = make_houses()."]; } }]''',
   need='[{ re: /K_r\\b/, msg: "Η νέα πτήση θέλει το πλήκτρο pygame.K_r." }, { re: /get_rect\\s*\\(\\s*center/, msg: "Το μήνυμα θέλει κέντρο: text.get_rect(center=(W // 2, 200))." }]')

ex(id="nf_10", tag="Ο στόχος", title="Όλο και πιο γρήγορα · ρεκόρ",
   desc="Το τελευταίο βήμα: δυσκολία και ρεκόρ. 1. Η ταχύτητα της πόλης ανεβαίνει με το σκορ: speed = SPEED + score // 5, δηλαδή +1 για κάθε 5 δώρα (και τα σύννεφα έρχονται κι αυτά πιο γρήγορα). 2. best = 0 πριν από τον βρόχο, και όταν τελειώνει η πτήση, best = max(best, score). Το R δεν το μηδενίζει! 3. Γράψε «Ρεκόρ: N» με χρυσά γράμματα (GOLD) στο (250, 10). Και μετά παίξε: πόσα δώρα μπορείς να μοιράσεις;",
   ex="Όσο μοιράζεις δώρα, η πόλη τρέχει πιο γρήγορα. Μετά από κάθε «Τέλος πτήσης!» το «Ρεκόρ: N» κρατά το καλύτερο σκορ, και μένει και μετά το R.",
   hint="speed = SPEED + score // 5. Πριν από τον βρόχο best = 0. Μέσα στο if lives <= 0:, κάτω από το game_over = True: best = max(best, score). Στη σχεδίαση: screen.blit(font.render(f\"Ρεκόρ: {best}\", True, GOLD), (250, 10))",
   tests='''[{ name: "όλο και πιο γρήγορα", frames: 900, setup: "import random as _r\\n_r.choice = lambda s: 110\\n_r.randint = lambda a, b: 30\\n", keys: nfEvery(1, 900, 34, "SPACE").concat(nfEvery(5, 900, 3, "DOWN")),
          expect: function (g) {
          var sc = nfNum(g, -3, "Δώρα"), sp = nfSpeed(g, -3, -2);
          return [sc == null && "Λείπει το «Δώρα: N».",
                  sc != null && sc < 5 && "Περίμενα τουλάχιστον 5 δώρα σε 900 καρέ, βρήκα " + sc + ".",
                  sc >= 5 && sp !== 3 + Math.floor(sc / 5) && "Με " + sc + " δώρα η πόλη θέλει να πηγαίνει " + (3 + Math.floor(sc / 5)) + " pixel ανά καρέ (SPEED + score // 5), πηγαίνει " + sp + ".",
                  nfNum(g, -1, "Ρεκόρ") == null && "Λείπει το «Ρεκόρ: N» στο (250, 10)."]; } },
                  { name: "το ρεκόρ μένει μετά το R", frames: 450, setup: "import random as _r\\n_r.choice = lambda s: 110\\n_r.randint = lambda a, b: 110\\n", keys: nfEvery(1, 450, 34, "SPACE").concat(nfEvery(5, 450, 3, "DOWN"), [[420, "tap", "r"]]),
          expect: function (g) {
          var t = g.texts(410).join(" | "), s = nfNum(g, 410, "Δώρα"), b1 = nfNum(g, 410, "Ρεκόρ"), b2 = nfNum(g, -1, "Ρεκόρ");
          return [!/Τέλος πτήσης!/.test(t) && "Τρία σύννεφα πάνω στο έλκηθρο: περίμενα «Τέλος πτήσης!» ως το καρέ 410.",
                  b1 == null && "Λείπει το «Ρεκόρ: N» στο (250, 10).",
                  b1 != null && b1 !== s && "Στο «Τέλος πτήσης!» με «Δώρα: " + s + "» περίμενα «Ρεκόρ: " + s + "», βρήκα «Ρεκόρ: " + b1 + "»: best = max(best, score).",
                  b1 != null && b2 !== s && "Μετά το R το ρεκόρ θέλει να μένει " + s + ", βρήκα «Ρεκόρ: " + b2 + "».",
                  nfNum(g, -1, "Δώρα") !== 0 && "Μετά το R περίμενα «Δώρα: 0»."]; } }]''',
   need='[{ re: /score\\s*\\/\\/\\s*5/, msg: "Η ταχύτητα θέλει speed = SPEED + score // 5." }, { re: /max\\s*\\(/, msg: "Το ρεκόρ θέλει best = max(best, score)." }]')

ex(id="nf_11", tag="Το δικό σου", title="Το δικό μου παιχνίδι",
   desc="Το παιχνίδι δουλεύει. Τώρα κάν' το δικό σου! Άλλαξε ή πρόσθεσε τουλάχιστον 5 γραμμές κώδικα. Ο έλεγχος μετρά τις αλλαγές και δοκιμάζει ότι το παιχνίδι τρέχει χωρίς σφάλμα. Ιδέες: 🎨 δικά σου χρώματα και τίτλος, μισοφέγγαρο · 🦌 τάρανδος μπροστά από το έλκηθρο, με κόκκινη μύτη · ⭐ χρυσό δώρο: κάθε 5ο δώρο αξίζει 3 πόντους · 🔔 ήχος όταν μπαίνει δώρο: bell = pygame.mixer.Sound(\"bell.wav\") και bell.play() (δες «🖼 Εικόνες και ήχοι») · ❄ χιόνι που πέφτει (λίστα με νιφάδες) · 🎒 σακί με 20 δώρα: όταν αδειάσει, τέλος · ❤ μια καρδιά που πετά και δίνει ζωή · 🏆 «Επίπεδο N» που ανεβαίνει κάθε 5 δώρα · 🖼 η εικόνα santa.png στη θέση του κόκκινου ορθογωνίου. Στο τέλος: επίδειξη στην τάξη και ψηφοφορία για το καλύτερο παιχνίδι! Με το ⬇ .py το παίρνεις και σπίτι (pip install pygame).",
   ex="Το δικό σου χριστουγεννιάτικο παιχνίδι!",
   hint="Ξεκίνα από κάτι μικρό: άλλαξε το MAX_GIFTS σε 3, το JUMP σε -8 και τα χρώματα RED και GOLD. Μετά διάλεξε μια ιδέα. Για ήχο: πριν από τον βρόχο bell = pygame.mixer.Sound(\"bell.wav\"), και κάτω από το score += 1 γράψε bell.play().",
   tests='''[{ name: "η πτήση σου", frames: 300, keys: nfEvery(1, 300, 34, "SPACE").concat(nfEvery(5, 300, 7, "DOWN")),
          expect: function (g) { return [g.frames < 300 && "Το παιχνίδι σταμάτησε πριν από τα 300 καρέ."]; } }]''',
   own=True)

# ---------- starters / λύσεις ----------
for i, e in enumerate(EX[:10]):
    e["starter"], e["solution"] = ST[i + 1], SOL[i + 1]
EX[10]["starter"] = SOL[10]
s11 = SOL[10]
for a, b in [("MAX_GIFTS = 2 ", "MAX_GIFTS = 3 "), ("JUMP = -7 ", "JUMP = -8 "), ("RED = (200, 30, 40)", "RED = (180, 20, 120)"),
             ("font = pygame.font.SysFont(None, 36)\n", "font = pygame.font.SysFont(None, 36)\nbell = pygame.mixer.Sound(\"bell.wav\")\n"),
             ("                score += 1\n", "                score += 1\n                bell.play()\n"),
             ("    pygame.draw.circle(screen, MOON, (540, 80), 40)\n", "    pygame.draw.circle(screen, MOON, (540, 80), 40)\n    pygame.draw.circle(screen, NIGHT, (525, 70), 35)\n")]:
    assert s11.count(a) == 1, a
    s11 = s11.replace(a, b)
EX[10]["solution"] = s11


def js(s):
    return json.dumps(s, ensure_ascii=False)


out = []
for e in EX:
    extra = (",\n          need: " + e["need"]) if e.get("need") else ""
    if e.get("own"):
        extra += ",\n          own: function (code) { return nfOwn(code, this.starter); }"
    out.append('        { id: "%s", tag: %s, title: %s, pg: true,\n          desc: %s,\n          ex: %s,\n          starter: %s,\n          hint: %s,\n          tests: %s%s }'
               % (e["id"], js(e["tag"]), js(e["title"]), js(e["desc"]), js(e["ex"]), js(e["starter"]), js(e["hint"]), e["tests"], extra))
open(os.path.join(OUT, "jam_block.js"), "w", encoding="utf-8").write(",\n".join(out))
json.dump({e["id"]: {"solution": e["solution"], "starter": e["starter"]} for e in EX},
          open(os.path.join(OUT, "jam_sol.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open(os.path.join(OUT, "steps", "s11.py"), "w", encoding="utf-8").write(s11)
print(len(EX), "βήματα")
