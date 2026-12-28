import { PrismaClient, UserRole, BusinessType, ListingStatus, ListingTier, BillingCycle, VerificationStatus, EnquiryType, EnquiryStatus, ReviewStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MedDial Healthcare Directory database (Demo Data)...");

  // 1. Categories (all 17 required)
  const categoriesData = [
    { name: "General Physicians", slug: "general-physicians", icon: "Stethoscope", description: "Primary care doctors for fever, infections, and routine health checkups.", displayOrder: 1, isPopular: true },
    { name: "Cardiologists", slug: "cardiologists", icon: "HeartPulse", description: "Heart specialists for ECG, echocardiography, hypertension, and cardiac care.", displayOrder: 2, isPopular: true },
    { name: "Dermatologists", slug: "dermatologists", icon: "Sparkles", description: "Skin, hair, and nail specialists for acne, eczema, and cosmetic dermatology.", displayOrder: 3, isPopular: true },
    { name: "Dentists", slug: "dentists", icon: "Smile", description: "Dental clinics for root canal, implants, braces, and oral hygiene.", displayOrder: 4, isPopular: true },
    { name: "Neurologists", slug: "neurologists", icon: "Brain", description: "Brain, spine, and nervous system specialists.", displayOrder: 5, isPopular: false },
    { name: "Orthopaedic Doctors", slug: "orthopaedic-doctors", icon: "Bone", description: "Bone, joint, fracture, and sports injury specialists.", displayOrder: 6, isPopular: true },
    { name: "Paediatricians", slug: "paediatricians", icon: "Baby", description: "Child specialists for vaccinations, growth monitoring, and paediatric care.", displayOrder: 7, isPopular: true },
    { name: "Gynaecologists", slug: "gynaecologists", icon: "HeartHandshake", description: "Women's health, maternity, and obstetric specialists.", displayOrder: 8, isPopular: true },
    { name: "Eye Specialists", slug: "eye-specialists", icon: "Eye", description: "Ophthalmologists for cataract, LASIK, and vision care.", displayOrder: 9, isPopular: false },
    { name: "ENT Specialists", slug: "ent-specialists", icon: "Ear", description: "Ear, nose, throat, and sinus specialists.", displayOrder: 10, isPopular: false },
    { name: "Hospitals", slug: "hospitals", icon: "Hospital", description: "Multi-specialty and super-specialty hospitals with 24/7 emergency care.", displayOrder: 11, isPopular: true },
    { name: "Clinics", slug: "clinics", icon: "Building2", description: "Outpatient polyclinics and neighbourhood healthcare centres.", displayOrder: 12, isPopular: true },
    { name: "Diagnostic Centres", slug: "diagnostic-centres", icon: "Scan", description: "MRI, CT scan, ultrasound, X-ray, and imaging centres.", displayOrder: 13, isPopular: true },
    { name: "Pathology Labs", slug: "pathology-labs", icon: "Microscope", description: "Blood tests, urine analysis, and home sample collection labs.", displayOrder: 14, isPopular: true },
    { name: "Pharmacies", slug: "pharmacies", icon: "Pill", description: "24/7 medical stores, prescription medicines, and wellness products.", displayOrder: 15, isPopular: true },
    { name: "Physiotherapy Centres", slug: "physiotherapy-centres", icon: "Activity", description: "Rehabilitation, pain management, and post-surgery physiotherapy.", displayOrder: 16, isPopular: false },
    { name: "Veterinary Clinics", slug: "veterinary-clinics", icon: "PawPrint", description: "Pet doctors, vaccinations, and animal hospitals.", displayOrder: 17, isPopular: false },
    { name: "Homeopathy Doctors (BHMS)", slug: "homeopathy-doctors", icon: "Leaf", description: "BHMS & homeopathic physicians for holistic, chronic, skin, and allergy care.", displayOrder: 18, isPopular: true },
    { name: "BUMS Doctors (Unani)", slug: "bums-doctors", icon: "Sprout", description: "Qualified Unani (BUMS) physicians for traditional holistic and herbal medicine.", displayOrder: 19, isPopular: true },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.businessCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categories[cat.slug] = created.id;
  }

  // 2. Hierarchical Locations (Bihar Districts)
  const locationsData = [
    { country: "India", state: "Bihar", city: "Patna", area: "Central Patna", locality: "Boring Road", pinCode: "800001", slug: "patna-boring-road-800001", latitude: 25.6154, longitude: 85.1157, isPopular: true },
    { country: "India", state: "Bihar", city: "Patna", area: "South Patna", locality: "Kankarbagh", pinCode: "800020", slug: "patna-kankarbagh-800020", latitude: 25.5988, longitude: 85.1583, isPopular: true },
    { country: "India", state: "Bihar", city: "Darbhanga", area: "Central Darbhanga", locality: "Laheriasarai", pinCode: "846001", slug: "darbhanga-laheriasarai-846001", latitude: 26.1359, longitude: 85.8918, isPopular: true },
    { country: "India", state: "Bihar", city: "Muzaffarpur", area: "Central Muzaffarpur", locality: "Mithanpura", pinCode: "842002", slug: "muzaffarpur-mithanpura-842002", latitude: 26.1197, longitude: 85.3910, isPopular: true },
    { country: "India", state: "Bihar", city: "Gaya", area: "Central Gaya", locality: "AP Colony", pinCode: "823001", slug: "gaya-ap-colony-823001", latitude: 24.7914, longitude: 85.0002, isPopular: true },
    { country: "India", state: "Bihar", city: "Bhagalpur", area: "Central Bhagalpur", locality: "Tilkamanjhi", pinCode: "812001", slug: "bhagalpur-tilkamanjhi-812001", latitude: 25.2425, longitude: 87.0079, isPopular: true },
    { country: "India", state: "Bihar", city: "Purnia", area: "Central Purnia", locality: "Line Bazar", pinCode: "854301", slug: "purnia-line-bazar-854301", latitude: 25.7771, longitude: 87.4753, isPopular: true },
  ];

  const locations: Record<string, string> = {};
  for (const loc of locationsData) {
    const created = await prisma.location.upsert({
      where: { slug: loc.slug },
      update: loc,
      create: loc,
    });
    locations[loc.slug] = created.id;
  }

  // 3. Subscription Plans
  const plansData = [
    {
      name: "Free Basic Listing",
      slug: "free-basic",
      tier: ListingTier.FREE,
      billingCycle: BillingCycle.MONTHLY,
      priceInr: 0,
      leadCreditsIncluded: 5,
      maxImages: 3,
      features: ["Basic business profile", "Contact number & address", "Up to 3 photos", "Standard search listing"],
    },
    {
      name: "Premium Monthly",
      slug: "premium-monthly",
      tier: ListingTier.PREMIUM,
      billingCycle: BillingCycle.MONTHLY,
      priceInr: 1499,
      leadCreditsIncluded: 30,
      maxImages: 15,
      features: ["Priority search visibility", "Up to 15 gallery photos", "30 monthly lead credits", "Lead & click analytics", "Verified badge eligibility"],
    },
    {
      name: "Premium Quarterly",
      slug: "premium-quarterly",
      tier: ListingTier.PREMIUM,
      billingCycle: BillingCycle.QUARTERLY,
      priceInr: 3999,
      leadCreditsIncluded: 100,
      maxImages: 20,
      features: ["Priority search visibility", "Up to 20 gallery photos", "100 quarterly lead credits", "Full lead analytics", "11% savings"],
    },
    {
      name: "Sponsored Pro Annual",
      slug: "sponsored-annual",
      tier: ListingTier.SPONSORED,
      billingCycle: BillingCycle.ANNUAL,
      priceInr: 14999,
      leadCreditsIncluded: 500,
      maxImages: 30,
      features: ["Sponsored top search placement", "Homepage featured slot", "Category-level promotion", "500 annual lead credits", "Dedicated account support"],
    },
  ];

  for (const plan of plansData) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      update: plan,
      create: plan,
    });
  }

  // 4. Demo Users
  const adminHash = await bcrypt.hash("Admin@123", 10);
  const ownerHash = await bcrypt.hash("Owner@123", 10);
  const customerHash = await bcrypt.hash("Customer@123", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@meddial.in" },
    update: {},
    create: {
      name: "MedDial Admin",
      email: "admin@meddial.in",
      phone: "+919800000001",
      passwordHash: adminHash,
      role: UserRole.ADMIN,
      emailVerified: new Date(),
      phoneVerified: new Date(),
      consentAcceptedAt: new Date(),
      adminUser: {
        create: {
          department: "Trust & Operations",
          permissions: ["ALL"],
        },
      },
    },
  });

  const owner1User = await prisma.user.upsert({
    where: { email: "owner1@meddial.in" },
    update: {},
    create: {
      name: "Dr. Ananya Sen",
      email: "owner1@meddial.in",
      phone: "+919830011223",
      passwordHash: ownerHash,
      role: UserRole.BUSINESS_OWNER,
      emailVerified: new Date(),
      phoneVerified: new Date(),
      consentAcceptedAt: new Date(),
      businessOwner: {
        create: {
          companyName: "Sen Skin & Healthcare Group",
          medicalRegNo: "WBMC-48291",
          verificationStatus: VerificationStatus.VERIFIED,
        },
      },
    },
    include: { businessOwner: true },
  });

  const owner2User = await prisma.user.upsert({
    where: { email: "owner2@meddial.in" },
    update: {},
    create: {
      name: "Rajesh Verma",
      email: "owner2@meddial.in",
      phone: "+919835099887",
      passwordHash: ownerHash,
      role: UserRole.BUSINESS_OWNER,
      emailVerified: new Date(),
      phoneVerified: new Date(),
      consentAcceptedAt: new Date(),
      businessOwner: {
        create: {
          companyName: "Lifeline & Apex Healthcare",
          medicalRegNo: "REG-DL-99210",
          verificationStatus: VerificationStatus.VERIFIED,
        },
      },
    },
    include: { businessOwner: true },
  });

  const customerUser = await prisma.user.upsert({
    where: { email: "customer@meddial.in" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "customer@meddial.in",
      phone: "+919811122334",
      passwordHash: customerHash,
      role: UserRole.CUSTOMER,
      emailVerified: new Date(),
      phoneVerified: new Date(),
      consentAcceptedAt: new Date(),
    },
  });

  const owner1Id = owner1User.businessOwner!.id;
  const owner2Id = owner2User.businessOwner!.id;

  // 5. Demo Healthcare Businesses (Bihar-Only)
  const demoBusinesses = [
    {
      ownerId: owner1Id,
      categoryId: categories["dermatologists"],
      locationId: locations["patna-boring-road-800001"],
      name: "DermaCare Skin & Hair Clinic (Demo)",
      slug: "dermacare-skin-hair-clinic-patna",
      businessType: BusinessType.CLINIC,
      description: "Evidence-based dermatology, laser therapy, acne scar treatment, and hair restoration clinic led by board-certified dermatologists in Boring Road, Patna.",
      phone: "+919830011223",
      whatsappNumber: "+919830011223",
      email: "care@dermacarepatna.demo",
      website: "https://dermacare-demo.example.com",
      addressLine1: "42B Boring Road Crossing",
      landmark: "Near Alankar Place",
      latitude: 25.6154,
      longitude: 85.1157,
      consultationFeeMin: 600,
      consultationFeeMax: 1000,
      isVerified: true,
      isFeatured: true,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.8,
      totalReviews: 2,
      profileVisits: 1420,
      callClicks: 185,
      whatsappClicks: 94,
      enquiryCount: 42,
      faqs: [
        { q: "Do I need a prior appointment?", a: "Walk-ins are welcome, though prior 5-minute slot booking reduces waiting time." },
      ],
      doctors: [
        { name: "Dr. Ananya Sen", specialization: "Dermatologist & Trichologist", qualification: "MBBS, MD (Dermatology)", experienceYears: 12, registrationNumber: "BMC-48291", consultationFee: 700, bio: "Senior consultant dermatologist specializing in clinical dermatology and laser procedures.", isVerified: true },
      ],
      services: [
        { name: "Skin & Acne Consultation", description: "Detailed dermatological assessment", priceMin: 600, priceMax: 800, durationMins: 15 },
        { name: "PRP Hair Therapy", description: "Platelet-rich plasma session", priceMin: 3000, priceMax: 4500, durationMins: 45 },
      ],
    },
    {
      ownerId: owner1Id,
      categoryId: categories["cardiologists"],
      locationId: locations["muzaffarpur-mithanpura-842002"],
      name: "Mithila Heart & Cardiac Centre (Demo)",
      slug: "mithila-heart-cardiac-centre-muzaffarpur",
      businessType: BusinessType.DOCTOR,
      description: "Comprehensive cardiac consultation, ECG, 2D Echo, TMT stress testing, and hypertension management in Mithanpura, Muzaffarpur.",
      phone: "+919830044556",
      whatsappNumber: "+919830044556",
      email: "heart@mithilacare.demo",
      addressLine1: "Club Road, Mithanpura",
      landmark: "Near Pani Tanki Chowk",
      latitude: 26.1197,
      longitude: 85.3910,
      consultationFeeMin: 700,
      consultationFeeMax: 1200,
      isVerified: true,
      isFeatured: true,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.7,
      totalReviews: 1,
      profileVisits: 980,
      callClicks: 132,
      whatsappClicks: 61,
      enquiryCount: 28,
      faqs: [
        { q: "Is ECG done on-site?", a: "Yes, 12-lead ECG and 2D Echo are available on-site." },
      ],
      doctors: [
        { name: "Dr. Subir Chatterjee", specialization: "Interventional Cardiologist", qualification: "MBBS, MD, DM (Cardiology)", experienceYears: 16, registrationNumber: "BMC-33109", consultationFee: 800, bio: "Specialist in preventive cardiology and heart failure management.", isVerified: true },
      ],
      services: [
        { name: "Cardiac Consultation", priceMin: 700, priceMax: 1000, durationMins: 20 },
        { name: "2D Echocardiography", priceMin: 1500, priceMax: 2000, durationMins: 30 },
      ],
    },
    {
      ownerId: owner2Id,
      categoryId: categories["hospitals"],
      locationId: locations["patna-boring-road-800001"],
      name: "Patna Lifeline Multi-Specialty Hospital (Demo)",
      slug: "patna-lifeline-multi-specialty-hospital",
      businessType: BusinessType.HOSPITAL,
      description: "150-bed multi-specialty hospital with 24x7 trauma & emergency, ICU, cardiology, orthopaedics, and maternity care in Patna.",
      phone: "+919835099887",
      whatsappNumber: "+919835099887",
      email: "helpdesk@patnalifeline.demo",
      website: "https://patnalifeline-demo.example.com",
      addressLine1: "Boring Road Crossing, Opp. Alankar Place",
      landmark: "Near Boring Road Chauraha",
      latitude: 25.6154,
      longitude: 85.1157,
      consultationFeeMin: 500,
      consultationFeeMax: 1000,
      isVerified: true,
      isFeatured: true,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.6,
      totalReviews: 1,
      profileVisits: 2340,
      callClicks: 410,
      whatsappClicks: 180,
      enquiryCount: 75,
      faqs: [
        { q: "Do you have 24/7 emergency and ambulance?", a: "Yes, emergency care and ICU ambulance operate 24/7." },
      ],
      doctors: [
        { name: "Dr. Arvind Kumar", specialization: "Orthopaedic Surgeon", qualification: "MBBS, MS (Ortho)", experienceYears: 14, registrationNumber: "BMC-22914", consultationFee: 600, bio: "Joint replacement and trauma surgeon.", isVerified: true },
        { name: "Dr. Meera Jha", specialization: "Gynaecologist", qualification: "MBBS, MD (OBG)", experienceYears: 11, registrationNumber: "BMC-25811", consultationFee: 600, bio: "High-risk pregnancy specialist.", isVerified: true },
      ],
      services: [
        { name: "24x7 Emergency Consultation", priceMin: 500, priceMax: 800, durationMins: 20 },
        { name: "Full Body Health Checkup", priceMin: 1999, priceMax: 3999, durationMins: 120 },
      ],
    },
    {
      ownerId: owner2Id,
      categoryId: categories["diagnostic-centres"],
      locationId: locations["darbhanga-laheriasarai-846001"],
      name: "Darbhanga Apex Diagnostics & MRI (Demo)",
      slug: "darbhanga-apex-diagnostics-mri",
      businessType: BusinessType.DIAGNOSTIC_CENTRE,
      description: "Diagnostic centre offering MRI, CT scan, digital X-ray, ultrasound, and home blood sample collection in Laheriasarai, Darbhanga.",
      phone: "+919811199002",
      whatsappNumber: "+919811199002",
      email: "reports@darbhangaapex.demo",
      addressLine1: "Tower Chowk Road, Laheriasarai",
      landmark: "Near DMCH Gate",
      latitude: 26.1359,
      longitude: 85.8918,
      consultationFeeMin: 400,
      consultationFeeMax: 3500,
      isVerified: true,
      isFeatured: true,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.5,
      totalReviews: 0,
      profileVisits: 1150,
      callClicks: 220,
      whatsappClicks: 140,
      enquiryCount: 51,
      faqs: [
        { q: "How soon are MRI reports delivered?", a: "Digital reports are shared on WhatsApp/email within 6 hours." },
      ],
      doctors: [
        { name: "Dr. Rohit Malhotra", specialization: "Senior Radiologist", qualification: "MBBS, MD (Radiodiagnosis)", experienceYears: 13, registrationNumber: "BMC-61023", consultationFee: 700, isVerified: true },
      ],
      services: [
        { name: "MRI Brain / Spine", priceMin: 3000, priceMax: 4500, durationMins: 40 },
        { name: "Complete Blood Count & Thyroid Profile", priceMin: 450, priceMax: 900, durationMins: 15 },
      ],
    },
    {
      ownerId: owner2Id,
      categoryId: categories["dentists"],
      locationId: locations["gaya-ap-colony-823001"],
      name: "Magadh Smile Dental Studio (Demo)",
      slug: "magadh-smile-dental-studio-gaya",
      businessType: BusinessType.CLINIC,
      description: "Modern painless dentistry, dental implants, and root canal treatments in AP Colony, Gaya.",
      phone: "+919820077889",
      whatsappNumber: "+919820077889",
      email: "hello@magadhdental.demo",
      addressLine1: "Main Road, AP Colony",
      landmark: "Near Gaya College More",
      latitude: 24.7914,
      longitude: 85.0002,
      consultationFeeMin: 400,
      consultationFeeMax: 800,
      isVerified: true,
      isFeatured: false,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.9,
      totalReviews: 0,
      profileVisits: 620,
      callClicks: 75,
      whatsappClicks: 49,
      enquiryCount: 19,
      faqs: [],
      doctors: [
        { name: "Dr. Neha Kapoor", specialization: "Endodontist & Implantologist", qualification: "BDS, MDS", experienceYears: 9, registrationNumber: "BDC-18402", consultationFee: 400, isVerified: true },
      ],
      services: [
        { name: "Dental Checkup & Scaling", priceMin: 400, priceMax: 1200, durationMins: 30 },
        { name: "Single-Sitting Root Canal", priceMin: 3000, priceMax: 5000, durationMins: 60 },
      ],
    },
    {
      ownerId: owner1Id,
      categoryId: categories["pharmacies"],
      locationId: locations["bhagalpur-tilkamanjhi-812001"],
      name: "Seva 24x7 Care Pharmacy (Demo)",
      slug: "seva-24x7-care-pharmacy-bhagalpur",
      businessType: BusinessType.PHARMACY,
      description: "24-hour licensed pharmacy stocking genuine prescription medicines and surgical supplies in Tilkamanjhi, Bhagalpur.",
      phone: "+919845033221",
      whatsappNumber: "+919845033221",
      addressLine1: "Kutchery Road, Tilkamanjhi",
      landmark: "Near Tilkamanjhi Chowk",
      latitude: 25.2425,
      longitude: 87.0079,
      consultationFeeMin: 0,
      consultationFeeMax: 0,
      isVerified: true,
      isFeatured: false,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.4,
      totalReviews: 0,
      profileVisits: 510,
      callClicks: 112,
      whatsappClicks: 88,
      enquiryCount: 15,
      faqs: [],
      doctors: [],
      services: [
        { name: "Prescription Medicine Delivery", priceMin: 0, priceMax: 50, durationMins: 60 },
      ],
    },
    {
      ownerId: owner2Id,
      categoryId: categories["general-physicians"],
      locationId: locations["patna-kankarbagh-800020"],
      name: "Dr. R.K. Sinha Family Clinic (Demo)",
      slug: "dr-rk-sinha-family-clinic-patna",
      businessType: BusinessType.DOCTOR,
      description: "Trusted family physician for diabetes, thyroid, fever, and preventive adult care in Kankarbagh, Patna.",
      phone: "+919835211004",
      whatsappNumber: "+919835211004",
      addressLine1: "Main Road, Kankarbagh Colony",
      landmark: "Near Kendriya Vidyalaya",
      latitude: 25.5988,
      longitude: 85.1583,
      consultationFeeMin: 400,
      consultationFeeMax: 500,
      isVerified: true,
      isFeatured: false,
      isSponsored: false,
      listingTier: ListingTier.FREE,
      status: ListingStatus.APPROVED,
      averageRating: 4.6,
      totalReviews: 0,
      profileVisits: 145,
      callClicks: 14,
      whatsappClicks: 9,
      enquiryCount: 5,
      faqs: [],
      doctors: [
        { name: "Dr. R.K. Sinha", specialization: "General Physician", qualification: "MBBS, MD (General Medicine)", experienceYears: 18, registrationNumber: "BMC-11402", consultationFee: 400, isVerified: true },
      ],
      services: [
        { name: "General Consultation", priceMin: 400, priceMax: 500, durationMins: 15 },
      ],
    },
  ];

  const createdBusinessIds: Record<string, string> = {};

  for (const b of demoBusinesses) {
    const existing = await prisma.business.findUnique({ where: { slug: b.slug } });
    if (existing) {
      createdBusinessIds[b.slug] = existing.id;
      continue;
    }

    const { doctors, services, ...bizData } = b;
    const created = await prisma.business.create({
      data: {
        ...bizData,
        doctors: { create: doctors },
        services: { create: services },
        hours: {
          create: [0, 1, 2, 3, 4, 5, 6].map((day) => ({
            dayOfWeek: day,
            openTime: day === 0 ? "10:00" : "09:00",
            closeTime: day === 0 ? "14:00" : "21:00",
            isClosed: b.businessType === BusinessType.PHARMACY ? false : day === 0 && b.businessType !== BusinessType.HOSPITAL,
          })),
        },
        leadCredit: {
          create: {
            balance: 15,
            totalPurchased: 15,
          },
        },
      },
    });
    createdBusinessIds[b.slug] = created.id;
  }

  // 6. Sample Enquiries & Verified Reviews
  const dermaId = createdBusinessIds["dermacare-skin-hair-clinic-patna"];
  if (dermaId) {
    const existingEnq = await prisma.enquiry.findFirst({ where: { businessId: dermaId, userId: customerUser.id } });
    if (!existingEnq) {
      await prisma.enquiry.create({
        data: {
          businessId: dermaId,
          userId: customerUser.id,
          customerName: "Priya Sharma",
          customerPhone: "+919811122334",
          customerEmail: "customer@meddial.in",
          enquiryType: EnquiryType.APPOINTMENT,
          message: "Looking for an evening consultation slot with Dr. Ananya Sen for skin allergy.",
          status: EnquiryStatus.CONVERTED,
        },
      });
    }

    const existingRev = await prisma.review.findUnique({
      where: { businessId_userId: { businessId: dermaId, userId: customerUser.id } },
    });
    if (!existingRev) {
      await prisma.review.create({
        data: {
          businessId: dermaId,
          userId: customerUser.id,
          rating: 5,
          title: "Very thorough diagnosis and clean clinic",
          comment: "Dr. Ananya Sen explained the treatment clearly and didn't prescribe unnecessary products. Staff was polite.",
          isVerifiedInteraction: true,
          status: ReviewStatus.PUBLISHED,
          response: {
            create: {
              responderId: owner1User.id,
              responseText: "Thank you Priya! Wishing you a speedy recovery.",
            },
          },
        },
      });
    }
  }

  // 7. Initial Audit Log
  await prisma.auditLog.create({
    data: {
      actorId: adminUser.id,
      action: "SEED_DATABASE",
      entityType: "SYSTEM",
      entityId: "initial-seed",
      details: { message: "Seeded demo categories, locations, plans, users, and healthcare listings." },
    },
  });

  console.log("Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
