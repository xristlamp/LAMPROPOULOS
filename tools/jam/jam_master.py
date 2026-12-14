import pygame
@@4
import random
@@end

W, H = 640, 480
GROUND = 440                 # εδώ αρχίζει το χιόνι
NIGHT = (15, 20, 60)
MOON = (250, 245, 200)
WHITE = (255, 255, 255)
SNOW = (235, 240, 255)
STARS = [(40, 60), (120, 30), (200, 90), (290, 40), (370, 110), (450, 50),
         (600, 170), (80, 160), (250, 180), (500, 210), (330, 230), (20, 250)]
@@2
RED = (200, 30, 40)
GOLD = (255, 200, 0)
@@end
@@3
GRAVITY = 0.4                # πόσο «τραβάει» η γη σε κάθε καρέ
JUMP = -7                    # η ταχύτητα προς τα πάνω με το Space
@@end
@@4
SPEED = 3                    # πόσο γρήγορα περνά η πόλη από κάτω
BRICK = (150, 60, 40)
ROOF = (90, 40, 30)
CHIMNEY = (110, 50, 40)
WINDOW = (255, 220, 100)
@@end
@@5
MAX_GIFTS = 2                # πόσα δώρα μπορούν να πέφτουν μαζί
GIFT = (40, 180, 80)
@@end
@@8
CLOUD = (90, 90, 110)
@@end
@@4


def make_houses():
    """Τέσσερα σπίτια στη σειρά, ανά 180 pixel."""
    heights = [100, 140, 80, 120]
    houses = []
    for i in range(4):
        houses.append(pygame.Rect(250 + i * 180, GROUND - heights[i], 90, heights[i]))
    return houses


def chimney_of(house):
    """Η καμινάδα ενός σπιτιού: 20 x 40, πάνω δεξιά."""
    return pygame.Rect(house.x + 60, house.y - 40, 20, 40)


def draw_house(house):
    pygame.draw.rect(screen, CHIMNEY, chimney_of(house))
    pygame.draw.polygon(screen, ROOF, [(house.x - 5, house.y), (house.centerx, house.y - 30), (house.right + 5, house.y)])
    pygame.draw.rect(screen, BRICK, house)
    pygame.draw.rect(screen, WINDOW, (house.x + 15, house.y + 20, 22, 22))
@@end
@@5


def draw_gift(gift):
    pygame.draw.rect(screen, GIFT, gift)
    pygame.draw.line(screen, WHITE, gift.midtop, gift.midbottom, 3)
    pygame.draw.line(screen, WHITE, gift.midleft, gift.midright, 3)
@@end
@@8


def draw_cloud(cloud):
    pygame.draw.ellipse(screen, CLOUD, (cloud.x + 10, cloud.y - 12, 35, 30))
    pygame.draw.ellipse(screen, CLOUD, (cloud.x + 35, cloud.y - 18, 35, 34))
    pygame.draw.ellipse(screen, CLOUD, cloud)
@@end


pygame.init()
@@1 todo
# 1. παράθυρο W x H με τίτλο «Η νυχτερινή πτήση»
screen = pygame.display.set_mode((W, H))
pygame.display.set_caption("Η νυχτερινή πτήση")
@@end
clock = pygame.time.Clock()
@@6
font = pygame.font.SysFont(None, 36)
@@end
@@9
big = pygame.font.SysFont(None, 72)
@@end

@@2 todo
# το έλκηθρο: ορθογώνιο 60 x 30 με πάνω αριστερή γωνία (120, 150)
sleigh = pygame.Rect(120, 150, 60, 30)
@@end
@@3 todo
# η θέση y (με δεκαδικά) και η ταχύτητα vy του έλκηθρου
y = 150
vy = 0
@@end
@@4
houses = make_houses()
@@end
@@5 todo
# τα δώρα που πέφτουν (λίστα από Rect)
gifts = []
@@end
@@6 todo
# το σκορ
score = 0
@@end
@@7 todo
# οι ζωές
lives = 3
@@end
@@8
clouds = []
frame = 0                    # μετράει τα καρέ
@@end
@@10 todo
# το ρεκόρ
best = 0
@@end
@@3
game_over = False            # θα γίνει True στο βήμα 9, όταν τελειώσουν οι ζωές
@@end

running = True
while running:
    # --- συμβάντα ---
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
@@3 todo
        # Space: το έλκηθρο τινάζεται προς τα πάνω (vy = JUMP)
        elif event.type == pygame.KEYDOWN:
            if event.key == pygame.K_SPACE:
                vy = JUMP
@@end
@@5 todo
            # ↓ (K_DOWN): νέο δώρο 16 x 16 κάτω από το έλκηθρο, αν πέφτουν λιγότερα από MAX_GIFTS
            elif event.key == pygame.K_DOWN and len(gifts) < MAX_GIFTS:
                gifts.append(pygame.Rect(sleigh.centerx - 8, sleigh.bottom, 16, 16))
@@end
@@9 todo
            # R μετά το τέλος: όλα από την αρχή
            elif event.key == pygame.K_r and game_over:
                y = 150
                vy = 0
                houses = make_houses()
                gifts = []
                clouds = []
                score = 0
                lives = 3
                game_over = False
@@end

@@3
    # --- ενημέρωση (μόνο όσο παίζουμε) ---
    if not game_over:
@@end
@@4-9
        speed = SPEED
@@end
@@10 todo
        # η ταχύτητα: +1 για κάθε 5 δώρα
        speed = SPEED + score // 5
@@starter
        # η ταχύτητα: +1 για κάθε 5 δώρα
        speed = SPEED
@@end
@@3 todo
        # βαρύτητα: vy += GRAVITY, y += vy, ταβάνι στο 0, και sleigh.y = int(y)
        vy += GRAVITY
        y += vy
        if y < 0:
            y = 0
            vy = 0
        sleigh.y = int(y)
@@starter
        # βαρύτητα: vy += GRAVITY, y += vy, ταβάνι στο 0, και sleigh.y = int(y)
        pass
@@end
@@3-6 todo
        # στο χιόνι: δεν πέφτει πιο κάτω από το GROUND
        if sleigh.bottom > GROUND:
            sleigh.bottom = GROUND
            y = sleigh.y
            vy = 0
@@end
@@4 todo
        # η πόλη κινείται: κάθε σπίτι πάει speed pixel αριστερά·
        # όταν βγει αριστερά (right < 0), ξαναμπαίνει δεξιά (+4 * 180) με τυχαίο ύψος
        for house in houses:
            house.x -= speed
            if house.right < 0:
                house.x += 4 * 180
                house.height = random.choice([80, 110, 140])
                house.bottom = GROUND
@@end
@@5-5 todo
        # τα δώρα πέφτουν 5 pixel· όσα φτάσουν στο χιόνι βγαίνουν από τη λίστα
        for gift in gifts[:]:
            gift.y += 5
            if gift.bottom > GROUND:
                gifts.remove(gift)
@@end
@@6 todo
        # τα δώρα: στην καμινάδα → score += 1 και φεύγει · στο σπίτι ή στο χιόνι → φεύγει
        chimneys = [chimney_of(house) for house in houses]
        for gift in gifts[:]:
            gift.y += 5
            if gift.collidelist(chimneys) != -1:
                score += 1
                gifts.remove(gift)
            elif gift.collidelist(houses) != -1 or gift.bottom > GROUND:
                gifts.remove(gift)
@@starter
        # τα δώρα: στην καμινάδα → score += 1 και φεύγει · στο σπίτι ή στο χιόνι → φεύγει
        chimneys = [chimney_of(house) for house in houses]
        for gift in gifts[:]:
            gift.y += 5
            if gift.bottom > GROUND:
                gifts.remove(gift)
@@end
@@8 todo
        # σύννεφα: ένα καινούργιο κάθε 90 καρέ· πάνε speed + 2 αριστερά·
        # αν χτυπήσει το έλκηθρο: -1 ζωή και φεύγει · αν βγει αριστερά: φεύγει
        frame += 1
        if frame % 90 == 0:
            clouds.append(pygame.Rect(W, random.randint(30, 200), 80, 40))
        for cloud in clouds[:]:
            cloud.x -= speed + 2
            if cloud.colliderect(sleigh):
                lives -= 1
                clouds.remove(cloud)
            elif cloud.right < 0:
                clouds.remove(cloud)
@@end
@@7 todo
        # τρακάρισμα στο χιόνι, σε σπίτι ή σε καμινάδα: -1 ζωή και το έλκηθρο ξεκινά πάλι από y = 60
        if sleigh.bottom > GROUND or sleigh.collidelist(houses + chimneys) != -1:
            lives -= 1
            y = 60
            vy = 0
            sleigh.y = y
@@end
@@9 todo
        # τέλος, όταν οι ζωές φτάσουν στο 0
        if lives <= 0:
            game_over = True
@@end
@@10 todo
            # ρεκόρ
            best = max(best, score)
@@end

    # --- σχεδίαση ---
@@1 todo
    # 2. ουρανός NIGHT και φεγγάρι MOON με κέντρο (540, 80) και ακτίνα 40
    screen.fill(NIGHT)
    pygame.draw.circle(screen, MOON, (540, 80), 40)
@@starter
    screen.fill((0, 0, 0))
    # 2. ουρανός NIGHT και φεγγάρι MOON με κέντρο (540, 80) και ακτίνα 40

@@end
@@1 todo
    # 3. αστέρια: για κάθε (sx, sy) της STARS, λευκός κύκλος με ακτίνα 2
    for (sx, sy) in STARS:
        pygame.draw.circle(screen, WHITE, (sx, sy), 2)
@@end
@@4 todo
    # τα σπίτια: draw_house για καθένα
    for house in houses:
        draw_house(house)
@@end
@@1 todo
    # 4. χιόνι: ορθογώνιο SNOW από το y = GROUND ως το κάτω μέρος
    pygame.draw.rect(screen, SNOW, (0, GROUND, W, H - GROUND))
@@end
@@5 todo
    # τα δώρα: draw_gift για καθένα
    for gift in gifts:
        draw_gift(gift)
@@end
@@8
    for cloud in clouds:
        draw_cloud(cloud)
@@end
@@2 todo
    # το έλκηθρο: κόκκινο σώμα με στρογγυλές γωνίες και χρυσό πέλμα από κάτω
    pygame.draw.rect(screen, RED, sleigh, border_radius=8)
    pygame.draw.rect(screen, GOLD, (sleigh.x - 5, sleigh.bottom + 2, 70, 4))
@@end
@@6 todo
    # «Δώρα: N» πάνω αριστερά
    screen.blit(font.render(f"Δώρα: {score}", True, WHITE), (10, 10))
@@end
@@7 todo
    # «Ζωές: N» πάνω δεξιά
    screen.blit(font.render(f"Ζωές: {lives}", True, WHITE), (W - 110, 10))
@@end
@@10 todo
    # «Ρεκόρ: N» στη μέση
    screen.blit(font.render(f"Ρεκόρ: {best}", True, GOLD), (250, 10))
@@end
@@9 todo
    # το μήνυμα του τέλους
    if game_over:
        text = big.render("Τέλος πτήσης!", True, WHITE)
        screen.blit(text, text.get_rect(center=(W // 2, 200)))
        info = font.render("Πάτα R για νέα πτήση", True, GOLD)
        screen.blit(info, info.get_rect(center=(W // 2, 260)))
@@end

    pygame.display.flip()
    clock.tick(60)

pygame.quit()
