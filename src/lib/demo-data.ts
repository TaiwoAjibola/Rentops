/**
 * Static demo data for no-DB mode. Design/demo only — not persistent.
 */
export const DEMO_NOW = new Date('2026-11-23T12:00:00.000Z');
export const id = (p: string, n: number) => `${p}_${String(n).padStart(3,'0')}`;

export const categories = [
  { id: id('cat',1), name:'Hotel', slug:'hotel', description:'Rooms and suites in hotels across Nigeria.', icon:null, imageUrl:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80', suggestedRateBasis:'NIGHTLY', sortOrder:0, isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id: id('cat',2), name:'Shortlet apartment', slug:'shortlet-apartment', description:'Fully furnished apartments for short stays.', icon:null, imageUrl:'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', suggestedRateBasis:'NIGHTLY', sortOrder:1, isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id: id('cat',3), name:'Serviced apartment', slug:'serviced-apartment', description:'Apartments with hotel-style services.', icon:null, imageUrl:'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80', suggestedRateBasis:'MONTHLY', sortOrder:2, isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id: id('cat',4), name:'Residential apartment', slug:'residential-apartment', description:'Long-let flats and maisonettes.', icon:null, imageUrl:'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80', suggestedRateBasis:'ANNUAL', sortOrder:3, isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];

export const amenities = [
  { id:id('am',1), name:'Air conditioning', slug:'air-conditioning', icon:'wind', group:'Comfort', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',2), name:'Free Wi-Fi', slug:'free-wifi', icon:'wifi', group:'Connectivity', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',3), name:'24-hour power', slug:'generator', icon:'zap', group:'Utilities', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',4), name:'Swimming pool', slug:'swimming-pool', icon:'waves', group:'Recreation', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',5), name:'Secure parking', slug:'parking', icon:'car', group:'Transport', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',6), name:'24-hour security', slug:'security', icon:'shield', group:'Safety', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',7), name:'Fully fitted kitchen', slug:'kitchen', icon:'utensils', group:'Comfort', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('am',8), name:'Gym', slug:'gym', icon:'dumbbell', group:'Recreation', isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];

export const locations = [
  { id:id('loc',1), name:'Lekki Phase 1', city:'Lagos', state:'Lagos', slug:'lekki-phase-1', popular:true, latitude:6.4301, longitude:3.4588, imageUrl:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80', sortOrder:0, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('loc',2), name:'Victoria Island', city:'Lagos', state:'Lagos', slug:'victoria-island', popular:true, latitude:6.4281, longitude:3.4219, imageUrl:'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80', sortOrder:1, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('loc',3), name:'Ikoyi', city:'Lagos', state:'Lagos', slug:'ikoyi', popular:true, latitude:6.4550, longitude:3.4350, imageUrl:'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80', sortOrder:2, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];

export const partners = [
  { id:id('prt',1), businessName:'Grand Hospitality', slug:'grand-hospitality', type:'HOTEL', email:'owner.grand@rentops.test', phone:'+2348010000001', whatsapp:null, website:null, description:'Premium hotel operator.', logoUrl:null, addressLine:'12 Admiralty Way', city:'Lagos', state:'Lagos', country:'Nigeria', verificationStatus:'VERIFIED', verifiedAt:DEMO_NOW, verifiedById:null, status:'ACTIVE', onboardingStep:'COMPLETE', payoutModel:'PLATFORM_COLLECTED', commissionRate:null, serviceFeeRate:null, settlementHoldDays:null, defaultCurrency:'NGN', legalName:null, registrationNumber:null, taxId:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('prt',2), businessName:'Lekki Shortlets', slug:'lekki-shortlets', type:'SHORTLET_OWNER', email:'owner.shortlets@rentops.test', phone:'+2348010000006', whatsapp:null, website:null, description:'Shortlet apartment operator in Lekki.', logoUrl:null, addressLine:'5 Chevron Drive', city:'Lagos', state:'Lagos', country:'Nigeria', verificationStatus:'VERIFIED', verifiedAt:DEMO_NOW, verifiedById:null, status:'ACTIVE', onboardingStep:'COMPLETE', payoutModel:'PLATFORM_COLLECTED', commissionRate:null, serviceFeeRate:null, settlementHoldDays:null, defaultCurrency:'NGN', legalName:null, registrationNumber:null, taxId:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];

export const users = [
  { id:id('usr',1), firstName:'Ada', lastName:'Okonkwo', email:'admin@rentops.test', phone:null, passwordHash:'demo', emailVerifiedAt:DEMO_NOW, phoneVerifiedAt:null, avatarUrl:null, dateOfBirth:null, nationality:'Nigeria', systemRole:'SUPER_ADMIN', status:'ACTIVE', bio:null, preferredCurrency:'NGN', preferredLanguage:'en', referralCode:null, referredById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW, lastLoginAt:DEMO_NOW },
  { id:id('usr',2), firstName:'Chidi', lastName:'Okafor', email:'chidi@example.com', phone:'+2348010000002', passwordHash:'demo', emailVerifiedAt:DEMO_NOW, phoneVerifiedAt:null, avatarUrl:null, dateOfBirth:null, nationality:'Nigeria', systemRole:'CUSTOMER', status:'ACTIVE', bio:null, preferredCurrency:'NGN', preferredLanguage:'en', referralCode:null, referredById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW, lastLoginAt:DEMO_NOW },
  { id:id('usr',3), firstName:'Amara', lastName:'Nwosu', email:'amara@example.com', phone:'+2348010000004', passwordHash:'demo', emailVerifiedAt:DEMO_NOW, phoneVerifiedAt:null, avatarUrl:null, dateOfBirth:null, nationality:'Nigeria', systemRole:'CUSTOMER', status:'ACTIVE', bio:null, preferredCurrency:'NGN', preferredLanguage:'en', referralCode:null, referredById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW, lastLoginAt:DEMO_NOW },
  { id:id('usr',4), firstName:'Ibrahim', lastName:'Musa', email:'owner.grand@rentops.test', phone:'+2348010000003', passwordHash:'demo', emailVerifiedAt:DEMO_NOW, phoneVerifiedAt:null, avatarUrl:null, dateOfBirth:null, nationality:'Nigeria', systemRole:'CUSTOMER', status:'ACTIVE', bio:null, preferredCurrency:'NGN', preferredLanguage:'en', referralCode:null, referredById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW, lastLoginAt:DEMO_NOW },
  { id:id('usr',5), firstName:'Temi', lastName:'Ogundipe', email:'owner.shortlets@rentops.test', phone:'+2348010000005', passwordHash:'demo', emailVerifiedAt:DEMO_NOW, phoneVerifiedAt:null, avatarUrl:null, dateOfBirth:null, nationality:'Nigeria', systemRole:'CUSTOMER', status:'ACTIVE', bio:null, preferredCurrency:'NGN', preferredLanguage:'en', referralCode:null, referredById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW, lastLoginAt:DEMO_NOW },
  { id:id('usr',6), firstName:'Tunde', lastName:'Bakare', email:'ops@rentops.test', phone:null, passwordHash:'demo', emailVerifiedAt:DEMO_NOW, phoneVerifiedAt:null, avatarUrl:null, dateOfBirth:null, nationality:'Nigeria', systemRole:'REMTOPS_OPERATIONS', status:'ACTIVE', bio:null, preferredCurrency:'NGN', preferredLanguage:'en', referralCode:null, referredById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW, lastLoginAt:DEMO_NOW },
];

export const partnerMembers = [
  { id:id('pm',1), partnerId:id('prt',1), userId:id('usr',4), role:'OWNER', permissions:null, jobTitle:'Owner', status:'ACTIVE', invitedById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('pm',2), partnerId:id('prt',2), userId:id('usr',5), role:'OWNER', permissions:null, jobTitle:'Owner', status:'ACTIVE', invitedById:null, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];


export const promotions = [
  { id:id('promo',1), code:'WELCOME10', description:'10% off your first booking', type:'PERCENTAGE', value:10, scope:'ALL', partnerId:null, categoryId:null, propertyId:null, maxDiscount:5000000, minAmount:5000000, startsAt:new Date('2026-01-01T00:00:00.000Z'), endsAt:new Date('2027-12-31T00:00:00.000Z'), usageLimit:500, usedCount:12, isActive:true, createdById:id('usr',1), createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('promo',2), code:'LEKKI5', description:'5% off Lekki Shortlets stays', type:'PERCENTAGE', value:5, scope:'PARTNER', partnerId:id('prt',2), categoryId:null, propertyId:null, maxDiscount:3000000, minAmount:0, startsAt:new Date('2026-01-01T00:00:00.000Z'), endsAt:new Date('2027-12-31T00:00:00.000Z'), usageLimit:null, usedCount:3, isActive:true, createdById:id('usr',5), createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('promo',3), code:'FLAT20K', description:'₦20,000 off stays above ₦150,000', type:'FIXED_AMOUNT', value:2000000, scope:'ALL', partnerId:null, categoryId:null, propertyId:null, maxDiscount:null, minAmount:15000000, startsAt:new Date('2026-01-01T00:00:00.000Z'), endsAt:new Date('2027-06-30T00:00:00.000Z'), usageLimit:100, usedCount:8, isActive:true, createdById:id('usr',1), createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];

export const agentPartners = [
  { id:id('agent',1), name:'Tomiwa Travels', slug:'tomiwa-travels', email:'agent.tomiwa@example.com', phone:'+2348011111111', status:'ACTIVE', markupPercent:5, commissionType:'PERCENTAGE', commissionValue:10, leadFee:500000, payoutTrigger:'ON_CHECKIN', notes:'Pays 10% of booking subtotal after check-in + ₦5,000 per qualified lead.', partnerId:id('prt',1), portfolioCode:'AG-TOMIWA', createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('agent',2), name:'StayWithLola', slug:'staywithlola', email:'lola@example.com', phone:'+2348022222222', status:'ACTIVE', markupPercent:7, commissionType:'FIXED_PER_BOOKING', commissionValue:1500000, leadFee:0, payoutTrigger:'ON_PAYMENT', notes:'Flat ₦15,000 per confirmed booking.', partnerId:id('prt',2), portfolioCode:'AG-LOLA', createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];

export const agentListings = [
  { id:id('alist',1), agentPartnerId:id('agent',1), propertyId:id('prop',1), isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('alist',2), agentPartnerId:id('agent',1), propertyId:id('prop',2), isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('alist',3), agentPartnerId:id('agent',2), propertyId:id('prop',2), isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('alist',4), agentPartnerId:id('agent',2), propertyId:id('prop',3), isActive:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];


export const partnerPortfolioSettings = [
  { id:id('pps',1), partnerId:id('prt',1), template:'classic', brandName:'Grand Hospitality', logoUrl:'', primaryColor:'#1f6f5c', accentColor:'#d7efe7', fontFamily:'plus-jakarta', headline:'Stay in comfort, book with confidence.', about:'Premium hotel stays across Lagos. Book directly for the best rates and instant confirmation.', contactPhone:'+2348010000001', whatsapp:'+2348010000001', email:'owner.grand@rentops.test', address:'12 Admiralty Way, Lekki Phase 1, Lagos', city:'Lagos', state:'Lagos', ctaLabel:'Book a stay', showWhatsapp:true, showPhone:true, showEmail:true, instagramUrl:'', facebookUrl:'', websiteUrl:'', heroImageUrl:'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80', createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('pps',2), partnerId:id('prt',2), template:'editorial', brandName:'Lekki Shortlets', logoUrl:'', primaryColor:'#0f766e', accentColor:'#f4efe6', fontFamily:'dm-serif', headline:'Beautiful shortlets for work, rest, and city living.', about:'Curated furnished apartments in Lekki. Flexible stays, clear pricing, direct booking.', contactPhone:'+2348010000006', whatsapp:'+2348010000006', email:'owner.shortlets@rentops.test', address:'5 Chevron Drive, Lekki, Lagos', city:'Lagos', state:'Lagos', ctaLabel:'Explore apartments', showWhatsapp:true, showPhone:true, showEmail:true, instagramUrl:'', facebookUrl:'', websiteUrl:'', heroImageUrl:'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80', createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];
export const channelConnections = [
  { id:id('ch',1), partnerId:id('prt',1), propertyId:id('prop',1), provider:'AIRBNB', status:'CONNECTED', externalListingId:'airbnb-grand-001', lastSyncAt:new Date('2026-11-23T10:30:00.000Z'), lastError:null, syncRates:true, syncAvailability:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('ch',2), partnerId:id('prt',1), propertyId:id('prop',1), provider:'BOOKING_COM', status:'PENDING', externalListingId:null, lastSyncAt:null, lastError:'Awaiting provider account mapping (demo).', syncRates:true, syncAvailability:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('ch',3), partnerId:id('prt',2), propertyId:id('prop',2), provider:'AIRBNB', status:'CONNECTED', externalListingId:'airbnb-lekki-201', lastSyncAt:new Date('2026-11-23T09:15:00.000Z'), lastError:null, syncRates:true, syncAvailability:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
  { id:id('ch',4), partnerId:id('prt',2), propertyId:id('prop',3), provider:'CHANNEX', status:'ERROR', externalListingId:'chx-8891', lastSyncAt:new Date('2026-11-22T18:00:00.000Z'), lastError:'Rate push failed: missing room mapping (demo).', syncRates:true, syncAvailability:true, createdAt:DEMO_NOW, updatedAt:DEMO_NOW },
];
export const unitMedia = [
  { id:id('um',1), unitId:id('unit',1), type:'IMAGE', url:'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1400&q=80', caption:'Bedroom', publicId:null, mimeType:null, size:null, width:1400, height:933, sortOrder:0, meta:null, createdAt:DEMO_NOW },
  { id:id('um',2), unitId:id('unit',1), type:'IMAGE', url:'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=80', caption:'Bathroom', publicId:null, mimeType:null, size:null, width:1400, height:933, sortOrder:1, meta:null, createdAt:DEMO_NOW },
  { id:id('um',3), unitId:id('unit',1), type:'VIRTUAL_TOUR_360', url:'https://pannellum.org/images/alma.jpg', caption:'360° room tour', publicId:null, mimeType:null, size:null, width:null, height:null, sortOrder:2, meta:{ provider:'pannellum', scenes:[{ id:'s1', name:'Room view', panorama:'https://pannellum.org/images/alma.jpg', hotspots:[{ yaw:20, pitch:0, to:'s2', label:'Bathroom' }] }, { id:'s2', name:'Bathroom', panorama:'https://pannellum.org/images/cerro-toco-0.jpg', hotspots:[{ yaw:-20, pitch:0, to:'s1', label:'Back to room' }] }] }, createdAt:DEMO_NOW },
  { id:id('um',4), unitId:id('unit',2), type:'IMAGE', url:'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1400&q=80', caption:'Living room', publicId:null, mimeType:null, size:null, width:1400, height:933, sortOrder:0, meta:null, createdAt:DEMO_NOW },
  { id:id('um',5), unitId:id('unit',2), type:'IMAGE', url:'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80', caption:'Bedroom', publicId:null, mimeType:null, size:null, width:1400, height:933, sortOrder:1, meta:null, createdAt:DEMO_NOW },
  { id:id('um',6), unitId:id('unit',3), type:'IMAGE', url:'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1400&q=80', caption:'Kitchen', publicId:null, mimeType:null, size:null, width:1400, height:933, sortOrder:0, meta:null, createdAt:DEMO_NOW },
  { id:id('um',7), unitId:id('unit',3), type:'IMAGE', url:'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80', caption:'Bedroom', publicId:null, mimeType:null, size:null, width:1400, height:933, sortOrder:1, meta:null, createdAt:DEMO_NOW },
];
