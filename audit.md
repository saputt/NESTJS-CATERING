# 🔍 Audit Kode NestJS — Catering API

> Audit dilakukan oleh: Senior Backend Engineer (AI)
> Tanggal: 2026-05-08
> Scope: Full backend review — struktur, kode, security, API design, database, testing

---

## Ringkasan Umum

Project ini adalah backend **Catering API** berbasis NestJS dengan Prisma ORM dan PostgreSQL. Secara keseluruhan, kode menunjukkan pemahaman dasar yang cukup baik tentang NestJS — ada pemisahan controller/service/repository, ada guard, ada pipe, dan ada DTO. Ini adalah fondasi yang bagus untuk developer yang sedang belajar.

Namun, terdapat beberapa **bug aktif** (kode yang akan crash di runtime), **masalah keamanan serius** (secret key hardcoded, .env masuk git), dan beberapa pola yang perlu diperbaiki agar kode ini layak digunakan di production.

**Skor keseluruhan: 5.5/10** — Fundamen ada, tapi masih banyak yang perlu diperbaiki sebelum bisa dianggap production-ready.

---

## Hal yang Sudah Bagus ✅

1. **Layering sudah ada** — Pemisahan Controller → Service → Repository → Prisma sudah dilakukan dengan konsisten di semua modul.
2. **DTO dengan class-validator** — Validasi request sudah menggunakan DTO dan class-validator. Ini best practice NestJS.
3. **ValidationPipe global di main.ts** — `whitelist: true` dan `forbidNonWhitelisted: true` sudah dipasang. Sangat bagus.
4. **Custom Pipe untuk fetch-by-id** — Pattern `MealByIdPipe`, `SubscriptionByIdPipe`, `TestimonialByIdPipe` adalah ide yang cukup kreatif untuk menghindari duplikasi lookup di controller.
5. **Password di-hash dengan bcrypt** — Password tidak disimpan plain text. Sangat penting.
6. **Swagger sudah diintegrasikan** — Dokumentasi API sudah ada.
7. **`PartialType` untuk UpdateDto** — Penggunaan `PartialType(CreateDto)` adalah pattern yang benar dan efisien.
8. **PrismaModule sebagai shared module** — Desain `PrismaModule` yang di-export dan dipakai modul lain sudah benar.
9. **JwtStrategy dengan Passport** — Implementasi JWT auth dengan passport-jwt sudah mengikuti pola NestJS yang standar.

---

## Masalah Utama 🚨

| # | Masalah | Severity |
|---|---------|----------|
| 1 | Secret key dan DB credentials di-commit ke git (`.env` tidak di `.gitignore` dengan benar) | **CRITICAL** |
| 2 | JWT Secret hardcoded `"SAUKIGANTENG"` — terlalu lemah dan bocor | **CRITICAL** |
| 3 | `register()` di `auth.service.ts` tidak await `createUser()` — user bisa tidak tersimpan | **CRITICAL** |
| 4 | `resumeSubscription()` membandingkan Date dengan `!==` (selalu false) | **CRITICAL** |
| 5 | `cancelSubscription()` logic terbalik — check `!== CANCEL` tapi update ke `CANCEL` | **CRITICAL** |
| 6 | `subsMealPlam()` di subscription controller — `@Body()` decorator hilang, dataSub tidak terbaca | **HIGH** |
| 7 | `SubscriptionController` tidak ada `@UseGuards(JwtAuthGuard)` — endpoint tidak terproteksi | **HIGH** |
| 8 | `update()` dan `remove()` di `TestimonialService` tidak diimplementasikan | **HIGH** |
| 9 | `remove()` di testimonial controller: `+id` (konversi ke number) tapi ID adalah string UUID | **HIGH** |
| 10 | `console.log(user)` di `get-user.decorator.ts` — logging sensitif di production | **MEDIUM** |
| 11 | `import { connect } from 'http2'` di `testimonial.repository.ts` — import tidak dipakai | **MEDIUM** |
| 12 | `@UseGuards(AuthGuard('jwt'))` di `TestimonialService` — guard dipasang di service, bukan controller | **MEDIUM** |
| 13 | `any` type dipakai di beberapa tempat (meal.repository, testimonial.repository) | **MEDIUM** |
| 14 | Enum `MEALTYPE` didefinisikan ulang di DTO padahal sudah ada di Prisma | **LOW** |
| 15 | Typo di banyak tempat: `subcription`, `testiominial`, `MealByIdpipe` (lowercase p) | **LOW** |

---

## Review Detail per Area

### 1. Struktur Project

```
src/
├── app.module.ts          ✅ Clean
├── main.ts                ✅ Baik, ValidationPipe global sudah ada
├── auth/                  ✅ Lengkap
├── meal/                  ✅ Lengkap
├── subscription/          ⚠️ Ada bug
├── testimonial/           ❌ Implementasi tidak selesai
├── common/                ✅ Lokasi guard & decorator sudah tepat
├── prisma/                ✅ Pattern module yang benar
└── dashboard/             ❌ Folder kosong — hapus atau isi
```

**Catatan Struktur:**
- Struktur modul per fitur (feature-based) sudah benar. Ini adalah NestJS best practice.
- Folder `dashboard/` kosong — sebaiknya dihapus dulu.
- `src/common/` hanya berisi `guards` dan `decorators` — bagus, tapi jika nanti ada filter/interceptor global, bisa ditambahkan di sini.
- Tidak ada `@nestjs/config` — env variable dibaca langsung dengan `process.env`. Ini riskan.

---

### 2. Penamaan

**Inkonsistensi yang ditemukan:**

| File/Class | Masalah | Seharusnya |
|------------|---------|------------|
| `MealByIdpipe` (class) | Huruf kecil di `pipe` | `MealByIdPipe` |
| `update-subcription.dto.ts` | Typo `subcription` | `update-subscription.dto.ts` |
| `subcription` di schema Prisma (field `User.subcription`) | Typo | `subscription` |
| `findAllSubsctiptions` | Typo `Subsctiptions` | `findAllSubscriptions` |
| `findTestiominialById` | Typo `Testimionial` | `findTestimonialById` |
| `subsMealPlam` | Typo `Plam` | `subsMealPlan` |
| `dataSubcription` | Typo | `dataSubscription` |
| `pausePeriodeStart/End` | Bahasa campur (Periode bukan Period) | `pausePeriodStart/End` |

**Naming convention lain:**
- `private repo: AuthRepository` — nama `repo` terlalu generik. Lebih baik `private authRepository: AuthRepository`.
- `private repoSubs: SubscriptionRepository` — tidak konsisten dengan `private repo` di modul lain.
- Variabel `isUserExist` seharusnya `user` atau `existingUser`. Prefix `is` biasanya untuk boolean.

---

### 3. TypeScript

**Penggunaan `any` yang harus dihindari:**

```typescript
// meal.repository.ts — BAD
async updateMeal(id: string, data: any) { ... }

// testimonial.repository.ts — BAD
async updateTestimonial(id: string, data: any) { ... }

// subscription.controller.ts — BAD
@Body() data: any
```

**Perbaikan:**
```typescript
// meal.repository.ts — GOOD
import { UpdateMealDto } from './dto/update-meal.dto';
async updateMeal(id: string, data: UpdateMealDto) { ... }
```

**Type annotation tidak tepat:**
```typescript
// update-subcription.dto.ts — WRONG TYPE
@IsString()
deliveryDay: number[];  // Dekoratornya @IsString tapi tipenya number[]
```

**Enum duplikat:**
```typescript
// create-subscription.dto.ts — UNNECESSARY
export enum MEALTYPE {   // Ini sudah ada di @prisma/client!
  BREAKFAST = 'BREAKFAST',
  ...
}
```

Gunakan langsung dari Prisma:
```typescript
import { MEALTYPE } from '@prisma/client';
```

---

### 4. NestJS Best Practices

**❌ `@UseGuards` di Service — SALAH:**
```typescript
// testimonial.service.ts — WRONG
@Injectable()
@UseGuards(AuthGuard('jwt'))   // Guard tidak bisa dipasang di service!
export class TestimonialService { ... }
```
Guard hanya bisa berfungsi di Controller atau route handler. Di Service tidak ada efeknya.

**❌ `MealRepository` di-import ke `SubscriptionController`:**
Subscription controller menggunakan `MealByIdPipe` dari modul Meal — ini sebenarnya oke karena sudah di-export. Tapi `SubscriptionController` tidak punya `@UseGuards`, jadi endpoint-nya terbuka.

**❌ JWT Secret di module registration:**
```typescript
// auth.module.ts — RISKY
JwtModule.register({
  secret: process.env.SECRET_JWT,  // Dibaca saat startup, bukan runtime
})
```
Lebih aman gunakan `JwtModule.registerAsync()` dengan `ConfigService`.

**✅ Yang sudah benar:**
- DI (Dependency Injection) digunakan dengan benar di semua tempat.
- Guard diextend dari `AuthGuard` dengan benar.
- Custom pipe mengimplementasi `PipeTransform` dengan benar.

---

### 5. API Design

**Masalah endpoint di `MealController`:**
```typescript
@Controller()         // ❌ Tidak ada prefix!
export class MealController {
  @Post('meal')       // Jadi endpoint: POST /api/meal
  @Get('meals')       // GET /api/meals — plural berbeda dengan singular
  @Get('meal/:mealId')
```

Seharusnya:
```typescript
@Controller('meals')  // ✅ Konsisten, menggunakan plural
export class MealController {
  @Post()             // POST /api/meals
  @Get()              // GET /api/meals
  @Get(':id')         // GET /api/meals/:id
  @Patch(':id')       // PATCH /api/meals/:id
  @Delete(':id')      // DELETE /api/meals/:id
```

**`SubscriptionController` juga tidak punya prefix controller:**
```typescript
@Controller()   // ❌
// Endpoint: POST /api/subscription/subscribe/:mealId — terlalu verbose
// Seharusnya: POST /api/subscriptions/:mealId
```

**HTTP Status Code yang hilang:**
```typescript
// auth.controller.ts — register tidak set 201
@Post('register')
async register(...) { ... }   // Seharusnya @HttpCode(HttpStatus.CREATED)
```

**Response tidak konsisten:**
- `testimonial.controller.ts` — `create()` langsung return service result tanpa wrapper `{ message, data }`.
- `pauseSubscription` dan `resumeSubscription` tidak return apapun (response undefined).

**`@ApiBearerAuth()` di semua endpoint auth:**
```typescript
// auth.controller.ts — MISLEADING
@ApiBearerAuth()    // Ini dipasang di controller Auth, padahal login/register tidak butuh token!
@Controller('auth')
```

---

### 6. Database dan Query

**Schema Prisma — masalah:**

```prisma
model User {
  subcription Subscription[]   // Typo: subcription
}

model MealPlan {
  subcription Subscription[]   // Typo: subcription
  price Int                    // Harga dalam integer — tidak ada unit (rupiah? sen?)
  star Decimal?                // Nama field ambigu, seharusnya `averageRating`
}

model Subscription {
  deliveryDay Int[]   // Array hari — tidak ada constraint 1-7
  endDate DateTime    // Tidak ada @default atau logic kapan ini di-set
}
```

**Tidak ada index yang penting:**
```prisma
model Testimonial {
  userId String
  mealId String
  // Tidak ada @@index([userId]) atau @@index([mealId])
  // Query findMany({ where: { mealId } }) akan full table scan!
}

model Subscription {
  userId String
  // Tidak ada @@index([userId])
}
```

**Tambahkan index:**
```prisma
model Testimonial {
  @@index([userId])
  @@index([mealId])
}

model Subscription {
  @@index([userId])
  @@index([status])
}
```

**Query `getAllMeals()` tanpa include:**
```typescript
// meal.repository.ts
async getAllMeals() {
  return await this.prisma.mealPlan.findMany();   // Tidak include testimonial/rating
}
```
Sedangkan `getMeal()` meng-include `testimonial`. Inkonsisten.

**Business logic `endDate` di service tapi juga dikirim dari DTO:**
```typescript
// create-subscription.dto.ts
endDate: Date;   // Client bisa kirim endDate sembarang!

// subscription.service.ts
const endDate = new Date();
endDate.setDate(now.getDate() + dayUntilLastOrder);   // Tapi service hitung sendiri
```
Terjadi konflik — `endDate` dari DTO tidak dipakai di service (ada `dataSubcription` yang tidak include `endDate` dari DTO), tapi repository mencoba baca `data.endDate`. Ini **bug aktif**.

---

### 7. Security

**🚨 CRITICAL — Credentials bocor di git:**
```
# .env
DATABASE_URL="postgresql://neondb_owner:npg_PMYs4a5iuGCR@..."  ← BOCOR!
SECRET_JWT="SAUKIGANTENG"                                        ← Terlalu lemah!
```

`.env` **harus** ada di `.gitignore`. Cek segera:
```bash
cat .gitignore | grep .env
```

Jika sudah terlanjur di-commit, segera:
1. Rotate database password di Neon dashboard
2. Ganti JWT secret dengan string random yang kuat (min 32 karakter)
3. Tambahkan `.env` ke `.gitignore`
4. Bersihkan git history dengan `git filter-branch` atau `BFG Repo Cleaner`

**🚨 CRITICAL — JWT Secret lemah:**
```
SECRET_JWT="SAUKIGANTENG"
```
JWT secret harus panjang dan random. Gunakan:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

**⚠️ HIGH — Endpoint subscription tidak terproteksi:**
```typescript
@Controller()
export class SubscriptionController {   // Tidak ada @UseGuards(JwtAuthGuard)!
```

**⚠️ HIGH — Login error message bocor informasi:**
```typescript
// auth.service.ts
throw new NotFoundException(`User with email : ${data.email} not found`);
```
Pesan ini memberi tahu attacker bahwa email tersebut tidak terdaftar. Gunakan pesan generik:
```typescript
throw new UnauthorizedException('Invalid credentials');
```

**⚠️ MEDIUM — console.log data user:**
```typescript
// get-user.decorator.ts
console.log(user);   // Data user (id, email, role) terlog ke console!
```

**✅ Yang sudah aman:**
- Password di-hash dengan bcrypt salt 10 — sudah benar.
- `whitelist: true` di ValidationPipe mencegah field asing masuk.
- JWT di-extract dari Bearer token header — standar dan aman.

---

### 8. Maintainability

**Duplikasi logic endDate di subscription:**
Logic kalkulasi `endDate` ada di service, tapi `endDate` juga dikirim dari DTO — membingungkan siapa yang bertanggung jawab.

**`hashing` class dengan static method — style tidak konsisten dengan NestJS:**
```typescript
// hash.util.ts — Class dengan static method
export class hashing { ... }   // Nama class tidak PascalCase!

// Seharusnya jadi injectable service:
@Injectable()
export class HashService {
  hash(password: string) { ... }
  compare(password: string, hash: string) { ... }
}
```

**`AuthRepository.deleteUser()` tidak pernah dipanggil:**
Ada method `deleteUser()` di `AuthRepository` tapi tidak ada endpoint untuk itu.

**`MealService.getMeal()` dan `MealService.updateMeal()` double-check existence:**
```typescript
// MealByIdPipe sudah fetch meal dari DB
// Tapi MealService.updateMeal() fetch lagi → double query!
async updateMeal(mealId: string, data: UpdateMealDto) {
  const isMealExist = await this.repo.getMeal(mealId);   // REDUNDANT!
```

---

### 9. Testing

**Kondisi testing saat ini:** Nyaris tidak ada test.
- `test/app.e2e-spec.ts` adalah boilerplate default dari NestJS CLI, test `GET /` yang bahkan sudah tidak relevan.
- Tidak ada unit test (`*.spec.ts`) untuk service, repository, atau pipe manapun.
- Folder `dashboard/` kosong — kemungkinan modul yang belum selesai.

**Bagian yang paling penting untuk di-test:**

| Prioritas | Unit yang harus di-test | Alasan |
|-----------|------------------------|--------|
| 🔴 High | `AuthService.login()` | Logic auth kritis |
| 🔴 High | `AuthService.register()` | Bug await ditemukan di sini |
| 🔴 High | `SubscriptionService.pauseSubscription()` | Logic kompleks & ada bug |
| 🔴 High | `SubscriptionService.resumeSubscription()` | Ada bug perbandingan Date |
| 🟡 Medium | `MealByIdPipe.transform()` | Custom pipe perlu diverifikasi |
| 🟡 Medium | `AdminGuard.canActivate()` | Guard security |

---

## Contoh Refactor

### Bug #1 — `register()` tidak di-await

**BEFORE (Bug aktif):**
```typescript
// auth.service.ts
async register(data: RegisterDto) {
  const isUserAlreadyExist = await this.repo.findUserByEmail(data.email);
  if (isUserAlreadyExist) throw new ConflictException(...);

  const newUser = { ... };
  this.repo.createUser(newUser);   // ❌ Tidak di-await! User mungkin tidak tersimpan
}
```

**AFTER (Fixed):**
```typescript
async register(data: RegisterDto): Promise<void> {
  const existingUser = await this.repo.findUserByEmail(data.email);
  if (existingUser) {
    throw new ConflictException(`Email ${data.email} sudah terdaftar`);
  }

  const hashedPassword = await this.hashService.hash(data.password);
  await this.repo.createUser({          // ✅ Di-await
    username: data.username,
    email: data.email,
    password: hashedPassword,
  });
}
```

---

### Bug #2 — Perbandingan Date yang salah di `resumeSubscription()`

**BEFORE (Bug aktif — akan selalu throw error):**
```typescript
async resumeSubscription(subsData: Subscription) {
  if (subsData.status !== STATUSSUBS.PAUSE)
    throw new NotAcceptableException(`Is already active`);
  const now = new Date();
  if (now !== subsData.pausePeriodeEnd)    // ❌ Object reference comparison — selalu true!
    throw new NotAcceptableException(`Subscription cannot be resume`);
  ...
}
```

**AFTER (Fixed):**
```typescript
async resumeSubscription(subsData: Subscription): Promise<Subscription> {
  if (subsData.status !== STATUSSUBS.PAUSE) {
    throw new BadRequestException('Subscription is not paused');
  }

  const now = new Date();
  const pauseEnd = new Date(subsData.pausePeriodeEnd!);

  if (now < pauseEnd) {           // ✅ Bandingkan nilai, bukan reference
    throw new BadRequestException(
      `Subscription pause period has not ended yet. Ends at: ${pauseEnd.toISOString()}`
    );
  }

  return this.repoSubs.updateStatusSubscription(subsData.id, STATUSSUBS.ACTIVE);
}
```

---

### Bug #3 — `cancelSubscription()` logic terbalik

**BEFORE (Logic terbalik):**
```typescript
async cancelSubscription(subsData: Subscription) {
  if (subsData.status !== STATUSSUBS.CANCEL)    // ❌ Harusnya === CANCEL (sudah cancel)
    throw new NotAcceptableException(`Subcription is already canceled`);
  return this.repoSubs.updateStatusSubscription(subsData.id, STATUSSUBS.CANCEL);
}
```

**AFTER:**
```typescript
async cancelSubscription(subsData: Subscription): Promise<Subscription> {
  if (subsData.status === STATUSSUBS.CANCEL) {   // ✅ Cek sudah di-cancel
    throw new BadRequestException('Subscription is already cancelled');
  }
  return this.repoSubs.updateStatusSubscription(subsData.id, STATUSSUBS.CANCEL);
}
```

---

### Fix #4 — `@Body()` decorator yang hilang di SubscriptionController

**BEFORE (Bug — dataSub akan undefined):**
```typescript
async subsMealPlam(
  @Param('mealId', MealByIdPipe) mealData: MealPlan,
  dataSub: CreateSubscriptionDto,      // ❌ Tidak ada @Body() decorator!
  @GetUser('id') userId: string,
)
```

**AFTER:**
```typescript
async subsMealPlan(
  @Param('mealId', MealByIdPipe) mealData: MealPlan,
  @Body() dataSub: CreateSubscriptionDto,   // ✅ @Body() decorator ditambahkan
  @GetUser('id') userId: string,
)
```

---

### Fix #5 — Konsistensi response wrapper

**BEFORE (testimonial.controller.ts — tidak ada wrapper):**
```typescript
@Post(':mealId')
create(@Body() data, @Param('mealId', MealByIdPipe) mealData, @GetUser('id') userId) {
  return this.testimonialService.create(data, mealData.id, userId);  // Raw data
}
```

**AFTER:**
```typescript
@Post(':mealId')
@HttpCode(HttpStatus.CREATED)
async create(
  @Body() data: CreateTestimonialDto,
  @Param('mealId', MealByIdPipe) mealData: MealPlan,
  @GetUser('id') userId: string,
) {
  const result = await this.testimonialService.create(data, mealData.id, userId);
  return {
    message: 'Testimonial created successfully',
    data: result,
  };
}
```

---

### Fix #6 — JWT Secret dengan `@nestjs/config`

**BEFORE:**
```typescript
// auth.module.ts — Tidak aman, dibaca saat compile
JwtModule.register({
  secret: process.env.SECRET_JWT,
})

// auth.service.ts — Magic string duplikat
const token = await this.jwt.signAsync(payload, {
  secret: process.env.SECRET_JWT,  // Secret didefinisikan dua kali!
  expiresIn: '7d',
})
```

**AFTER:**
```typescript
// app.module.ts
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ...
  ],
})
export class AppModule {}

// auth.module.ts
JwtModule.registerAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => ({
    secret: config.getOrThrow<string>('SECRET_JWT'),
    signOptions: { expiresIn: '7d' },
  }),
})

// auth.service.ts — Hapus secret dari sini, sudah diset di module
const token = await this.jwt.signAsync(payload);
```

---

## Prioritas Perbaikan

### 🔴 Fase 1 — HARUS diperbaiki SEKARANG (Critical Bugs & Security)

1. **Rotate credentials yang bocor** — Ganti password DB dan JWT secret sekarang juga
2. **Tambahkan `.env` ke `.gitignore`** — dan buat `.env.example` sebagai template
3. **Fix `await this.repo.createUser()`** — tambahkan `await` di `auth.service.ts`
4. **Fix `@Body()` decorator** yang hilang di `subsMealPlam()`
5. **Fix bug Date comparison** di `resumeSubscription()`
6. **Fix logic terbalik** di `cancelSubscription()`
7. **Tambahkan `@UseGuards(JwtAuthGuard)`** ke `SubscriptionController`

### 🟡 Fase 2 — Perbaiki setelahnya (High Priority)

8. **Implementasikan** `update()` dan `remove()` di `TestimonialService`
9. **Fix `remove()` di testimonial** — ganti `+id` (number) dengan `id` (string UUID)
10. **Pindahkan konfigurasi JWT** ke `@nestjs/config` + `JwtModule.registerAsync()`
11. **Fix konsistensi response** — semua endpoint harus return `{ message, data }`
12. **Fix HTTP status code** — register harus return 201
13. **Hapus `console.log(user)`** dari `get-user.decorator.ts`
14. **Hapus `import { connect } from 'http2'`** dari `testimonial.repository.ts`
15. **Fix typo** — `subcription` → `subscription` di schema Prisma (butuh migration!)
16. **Ganti `any` type** di repository dengan DTO yang tepat
17. **Perbaiki pesan error login** agar tidak bocor informasi email

### 🟢 Fase 3 — Nice to Have

18. **Tambahkan database index** di `Testimonial` dan `Subscription`
19. **Buat `HashService` injectable** daripada static class
20. **Buat global response interceptor** agar tidak perlu manual `{ message, data }` di setiap controller
21. **Tambahkan `@ApiTags`, `@ApiOperation`, `@ApiResponse`** di semua controller (bukan hanya Auth)
22. **Tambahkan pagination** untuk `getAllMeals()` dan `getAllSubscriptions()`
23. **Validasi `deliveryDay`** — pastikan nilai antara 1-7 dengan `@Min(1) @Max(7)`
24. **Tambahkan `@Min(1) @Max(5)`** untuk rating testimonial
25. **Tambahkan unit test** minimal untuk `AuthService`, `SubscriptionService`, dan guards
26. **Hapus folder `dashboard/`** yang masih kosong
27. **Buat interface/type untuk JWT payload** agar tidak duplikat di strategy dan service

---

## Materi Belajar Lanjutan

Berdasarkan kelemahan yang ditemukan, berikut topik yang direkomendasikan untuk dipelajari:

### 🔐 Security
- **OWASP Top 10** — Pahami ancaman keamanan web paling umum
- **Environment variable management** — `@nestjs/config` dan Vault/Secret Manager
- **JWT best practices** — Expiry, refresh token, secret key rotation
- **Information disclosure** — Kenapa error message tidak boleh bocorkan detail internal

### 🏗️ NestJS Patterns
- **`ConfigModule` dan `ConfigService`** — Cara yang benar mengelola env vars
- **Global Interceptors** — Buat `TransformResponseInterceptor` untuk standarisasi response
- **Global Exception Filter** — Standarisasi format error response
- **Lifecycle hooks** — `OnModuleInit`, `OnModuleDestroy`
- **Guards vs Middleware vs Interceptor** — Pahami perbedaan dan kapan menggunakannya

### 💾 Database
- **Prisma best practices** — Transactions, nested writes, select fields tertentu
- **Database indexing** — Kapan harus index, composite index
- **N+1 Problem** — Cara detect dan solve dengan Prisma `include`
- **Prisma migrations** — Shadow database, migration workflow

### 📝 TypeScript
- **Strict type safety** — Hindari `any`, gunakan generics
- **Utility types** — `Partial<T>`, `Pick<T>`, `Omit<T>`, `Record<K,V>`
- **Type guards** — `instanceof`, `typeof`, user-defined type guards

### 🧪 Testing
- **Unit testing dengan Jest** di NestJS — Mock dependencies
- **Integration testing** — Test dengan database nyata (test database)
- **`@nestjs/testing`** — `Test.createTestingModule()`
- **Test coverage** — Apa yang harus di-cover dan berapa target coverage

### 📐 Clean Code
- **SOLID Principles** — Single Responsibility, Open/Closed, dll
- **Error handling patterns** — Custom exceptions, domain errors
- **Git security** — Cara remove secrets dari git history

---

*Audit ini dibuat dengan tujuan pembelajaran. Setiap masalah yang ditemukan adalah kesempatan untuk tumbuh sebagai developer. Yang terpenting bukan kesempurnaan, tapi progress yang konsisten. Semangat! 🚀*
