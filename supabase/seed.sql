-- Tourism Agency — Web Platform & Admin CMS
-- Seed Data (Trilingual: RU / UZ Latin / EN)
-- Safe to run multiple times using ON CONFLICT

-- =============================================================================
-- CATEGORIES (7 standard categories from TZ 3.2)
-- =============================================================================
insert into public.categories (id, slug, icon, sort_order, is_active) values
  ('11111111-1111-4111-8111-111111111101', 'beach-holidays', 'umbrella-beach', 1, true),
  ('11111111-1111-4111-8111-111111111102', 'family-travel', 'users', 2, true),
  ('11111111-1111-4111-8111-111111111103', 'adventure', 'mountain', 3, true),
  ('11111111-1111-4111-8111-111111111104', 'cultural-tours', 'landmark', 4, true),
  ('11111111-1111-4111-8111-111111111105', 'luxury-travel', 'crown', 5, true),
  ('11111111-1111-4111-8111-111111111106', 'business-travel', 'briefcase', 6, true),
  ('11111111-1111-4111-8111-111111111107', 'weekend-tours', 'calendar-days', 7, true)
on conflict (slug) do nothing;

insert into public.category_translations (category_id, locale, name, description) values
  ('11111111-1111-4111-8111-111111111101', 'ru', 'Пляжный отдых', 'Лучшие курорты у тёплого моря и белоснежные пляжи'),
  ('11111111-1111-4111-8111-111111111101', 'uz', 'Sohil dam olishi', 'Iliq dengiz bo''yidagi eng sara kurortlar va oppoq sohillar'),
  ('11111111-1111-4111-8111-111111111101', 'en', 'Beach Holidays', 'Handpicked seaside resorts and pristine coastal escapes'),

  ('11111111-1111-4111-8111-111111111102', 'ru', 'Семейные туры', 'Комфортные программы для путешествий с детьми'),
  ('11111111-1111-4111-8111-111111111102', 'uz', 'Oilaviy sayohatlar', 'Bolalar bilan qulay va xavfsiz dam olish dasturlari'),
  ('11111111-1111-4111-8111-111111111102', 'en', 'Family Travel', 'Thoughtful itineraries designed for every generation'),

  ('11111111-1111-4111-8111-111111111103', 'ru', 'Приключения', 'Горы, сафари и активные маршруты'),
  ('11111111-1111-4111-8111-111111111103', 'uz', 'Sarguzashtlar', 'Tog''lar, safari va faol sayohat yo''nalishlari'),
  ('11111111-1111-4111-8111-111111111103', 'en', 'Adventure', 'Mountains, desert safaris, and active expeditions'),

  ('11111111-1111-4111-8111-111111111104', 'ru', 'Культурные туры', 'Наследие, архитектура и гастрономия'),
  ('11111111-1111-4111-8111-111111111104', 'uz', 'Madaniy turlar', 'Tarixiy meros, me''morchilik va gastronomiya'),
  ('11111111-1111-4111-8111-111111111104', 'en', 'Cultural Tours', 'Heritage cities, architecture, and curated culinary routes'),

  ('11111111-1111-4111-8111-111111111105', 'ru', 'Luxury-туры', 'Премиальные виллы, яхты и индивидуальный консьерж'),
  ('11111111-1111-4111-8111-111111111105', 'uz', 'Luxury sayohatlar', 'Premium villalar, yaxtalar va shaxsiy konsyerj xizmati'),
  ('11111111-1111-4111-8111-111111111105', 'en', 'Luxury Travel', 'Private villas, signature resorts, and bespoke concierge'),

  ('11111111-1111-4111-8111-111111111106', 'ru', 'Деловой туризм', 'Корпоративные выезды, форумы и MICE-программы'),
  ('11111111-1111-4111-8111-111111111106', 'uz', 'Biznes sayohatlar', 'Korporativ safarlar, forumlar va MICE dasturlari'),
  ('11111111-1111-4111-8111-111111111106', 'en', 'Business Travel', 'Corporate retreats, conferences, and MICE logistics'),

  ('11111111-1111-4111-8111-111111111107', 'ru', 'Туры выходного дня', 'Короткие вдохновляющие поездки на 2–4 дня'),
  ('11111111-1111-4111-8111-111111111107', 'uz', 'Dam olish kunlari turlari', '2–4 kunlik qisqa va ilhomlantiruvchi sayohatlar'),
  ('11111111-1111-4111-8111-111111111107', 'en', 'Weekend Tours', 'Effortless 2–4 day escapes close to home and abroad')
on conflict (category_id, locale) do nothing;

-- =============================================================================
-- DESTINATIONS
-- =============================================================================
insert into public.destinations (id, slug, country_code, image_url, gallery_urls, is_popular, is_published, sort_order) values
  ('22222222-2222-4222-8222-222222222201', 'turkey', 'TR', 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=80','https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1400&q=80'], true, true, 1),
  ('22222222-2222-4222-8222-222222222202', 'uae', 'AE', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80','https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1400&q=80'], true, true, 2),
  ('22222222-2222-4222-8222-222222222203', 'uzbekistan', 'UZ', 'https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80'], true, true, 3),
  ('22222222-2222-4222-8222-222222222204', 'maldives', 'MV', 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80'], true, true, 4),
  ('22222222-2222-4222-8222-222222222205', 'thailand', 'TH', 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80'], true, true, 5),
  ('22222222-2222-4222-8222-222222222206', 'egypt', 'EG', 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1400&q=80'], true, true, 6),
  ('22222222-2222-4222-8222-222222222207', 'georgia', 'GE', 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1400&q=80'], true, true, 7),
  ('22222222-2222-4222-8222-222222222208', 'azerbaijan', 'AZ', 'https://images.unsplash.com/photo-1596306499398-8d88944a5ec4?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1596306499398-8d88944a5ec4?auto=format&fit=crop&w=1400&q=80'], false, true, 8),
  ('22222222-2222-4222-8222-222222222209', 'saudi-arabia', 'SA', 'https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1400&q=80'], false, true, 9),
  ('22222222-2222-4222-8222-222222222210', 'qatar', 'QA', 'https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1400&q=80'], false, true, 10),
  ('22222222-2222-4222-8222-222222222211', 'malaysia', 'MY', 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80'], false, true, 11),
  ('22222222-2222-4222-8222-222222222212', 'indonesia', 'ID', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80'], false, true, 12),
  ('22222222-2222-4222-8222-222222222213', 'vietnam', 'VN', 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80'], false, true, 13),
  ('22222222-2222-4222-8222-222222222214', 'italy', 'IT', 'https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1400&q=80'], false, true, 14),
  ('22222222-2222-4222-8222-222222222215', 'france', 'FR', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80'], false, true, 15),
  ('22222222-2222-4222-8222-222222222216', 'switzerland', 'CH', 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80'], false, true, 16),
  ('22222222-2222-4222-8222-222222222217', 'spain', 'ES', 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80'], false, true, 17),
  ('22222222-2222-4222-8222-222222222218', 'japan', 'JP', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80'], false, true, 18),
  ('22222222-2222-4222-8222-222222222219', 'south-korea', 'KR', 'https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=80'], false, true, 19),
  ('22222222-2222-4222-8222-222222222220', 'kazakhstan', 'KZ', 'https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1400&q=80', array['https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1400&q=80'], false, true, 20)
on conflict (slug) do nothing;

insert into public.destination_translations (destination_id, locale, name, short_description, description, popular_cities, country_info, seo_title, seo_description) values
  ('22222222-2222-4222-8222-222222222201', 'ru', 'Турция', 'Средиземноморские курорты, Стамбул и Каппадокия', 'От изысканных отелей Антальи и Бодрума до утренних полётов на воздушных шарах в Каппадокии и исторического Стамбула.', array['Анталья','Стамбул','Бодрум','Каппадокия'], '{"visa":"Без визы до 90 дней","flight":"~4 ч 30 мин из Ташкента","season":"Апрель — Ноябрь"}'::jsonb, 'Туры в Турцию из Ташкента', 'Подбор премиальных туров в Турцию: Стамбул, Анталья, Бодрум и Каппадокия.'),
  ('22222222-2222-4222-8222-222222222201', 'uz', 'Turkiya', 'O''rta yer dengizi kurortlari, Istanbul va Kapadokya', 'Antaliya va Bodrumning nufuzli mehmonxonalaridan tortib, Kapadokyada havo sharlari parvozi va tarixiy Istanbulgacha.', array['Antaliya','Istanbul','Bodrum','Kapadokya'], '{"visa":"90 kungacha vizasiz","flight":"Toshkentdan ~4 soat 30 daqiqa","season":"Aprel — Noyabr"}'::jsonb, 'Turkiyaga turlar — SilkHorizon', 'Istanbul, Antaliya, Bodrum va Kapadokyaga premium turlar.'),
  ('22222222-2222-4222-8222-222222222201', 'en', 'Turkey', 'Mediterranean resorts, Istanbul & Cappadocia', 'From Riviera retreats in Antalya and Bodrum to sunrise hot-air balloons over Cappadocia and timeless Istanbul.', array['Antalya','Istanbul','Bodrum','Cappadocia'], '{"visa":"Visa-free up to 90 days","flight":"~4h 30m from Tashkent","season":"April — November"}'::jsonb, 'Turkey Tours & Packages', 'Curated Turkey holidays covering Istanbul, Antalya, Bodrum, and Cappadocia.'),

  ('22222222-2222-4222-8222-222222222202', 'ru', 'ОАЭ', 'Дубай, Абу-Даби и курорты Персидского залива', 'Ультрасовременная архитектура, безупречный сервис, пустынные резорты и первоклассный шопинг круглый год.', array['Дубай','Абу-Даби','Рас-эль-Хайма'], '{"visa":"Без визы до 30 дней","flight":"~3 ч 30 мин из Ташкента","season":"Октябрь — Май"}'::jsonb, 'Туры в ОАЭ и Дубай', 'Отдых и деловые поездки в Дубай и Абу-Даби.'),
  ('22222222-2222-4222-8222-222222222202', 'uz', 'BAA', 'Dubay, Abu-Dabi va Fors ko''rfazi kurortlari', 'Zamonaviy arxitektura, yuqori darajadagi xizmat, cho''l resortlari va yil bo''yi qulay dam olish.', array['Dubay','Abu-Dabi','Ras-al-Xayma'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~3 soat 30 daqiqa","season":"Oktyabr — May"}'::jsonb, 'BAA va Dubayga turlar', 'Dubay va Abu-Dabiga dam olish hamda biznes safarlari.'),
  ('22222222-2222-4222-8222-222222222202', 'en', 'UAE', 'Dubai, Abu Dhabi & Arabian Gulf resorts', 'Iconic skylines, desert sanctuaries, Michelin dining, and effortless winter sunshine.', array['Dubai','Abu Dhabi','Ras Al Khaimah'], '{"visa":"Visa-free up to 30 days","flight":"~3h 30m from Tashkent","season":"October — May"}'::jsonb, 'UAE & Dubai Luxury Tours', 'Private and family journeys to Dubai and Abu Dhabi.'),

  ('22222222-2222-4222-8222-222222222203', 'ru', 'Узбекистан', 'Жемчужины Шёлкового пути и горные курорты', 'Авторские культурные маршруты по Самарканду, Бухаре, Хиве и уикенды в горах Чимгана и Амирсоя.', array['Самарканд','Бухара','Хива','Амирсой'], '{"visa":"Внутренний туризм","flight":"Скоростной поезд Afrosiyob","season":"Круглый год"}'::jsonb, 'Туры по Узбекистану', 'Авторские туры в Самарканд, Бухару, Хиву и горные уикенды.'),
  ('22222222-2222-4222-8222-222222222203', 'uz', 'O''zbekiston', 'Ipak yo''li durdonalari va tog'' kurortlari', 'Samarqand, Buxoro, Xiva bo''ylab mualliflik madaniy turlari hamda Amirsoy tog'' dam olish dasturlari.', array['Samarqand','Buxoro','Xiva','Amirsoy'], '{"visa":"Ichki turizm","flight":"Afrosiyob tezyurar poyezdi","season":"Yil bo''yi"}'::jsonb, 'O''zbekiston bo''ylab turlar', 'Samarqand, Buxoro, Xiva va Amirsoyga eksklyuziv turlar.'),
  ('22222222-2222-4222-8222-222222222203', 'en', 'Uzbekistan', 'Silk Road heritage & alpine escapes', 'Bespoke heritage expeditions through Samarkand, Bukhara, and Khiva alongside Amirsoy mountain retreats.', array['Samarkand','Bukhara','Khiva','Amirsoy'], '{"visa":"Domestic & inbound","flight":"High-speed Afrosiyob rail","season":"Year-round"}'::jsonb, 'Uzbekistan Silk Road Tours', 'Curated cultural & luxury tours across Samarkand, Bukhara, and Khiva.'),

  ('22222222-2222-4222-8222-222222222204', 'ru', 'Мальдивы', 'Уединённые водные виллы в Индийском океане', 'Белоснежные атоллы, кристальные лагуны, приватные ужины и безупречный сервис для романтического и семейного отдыха.', array['Мале','Баа Атолл','Ари Атолл'], '{"visa":"Виза по прилёте бесплатно","flight":"Стыковочный рейс ~8 ч","season":"Ноябрь — Апрель"}'::jsonb, 'Туры на Мальдивы', 'Премиальные водные виллы и курорты на Мальдивах.'),
  ('22222222-2222-4222-8222-222222222204', 'uz', 'Maldiv orollari', 'Hind okeanidagi sokin suv usti villalari', 'Oppoq atollar, tiniq lagunalar, shaxsiy kechki ovqatlar va romantik hamda oilaviy hordiq.', array['Male','Baa Atolli','Ari Atolli'], '{"visa":"Kelishda bepul viza","flight":"Qulay reys ~8 soat","season":"Noyabr — Aprel"}'::jsonb, 'Maldiv orollariga turlar', 'Maldiv orollaridagi eng sara suv usti villalari.'),
  ('22222222-2222-4222-8222-222222222204', 'en', 'Maldives', 'Secluded overwater villas in the Indian Ocean', 'Turquoise lagoons, private reefs, and effortless barefoot luxury.', array['Male','Baa Atoll','Ari Atoll'], '{"visa":"Free visa on arrival","flight":"~8h connecting flight","season":"November — April"}'::jsonb, 'Maldives Luxury Escapes', 'Tailor-made overwater villa packages in the Maldives.'),

  ('22222222-2222-4222-8222-222222222205', 'ru', 'Таиланд', 'Тропические острова Пхукет, Самуи и Бангкок', 'Экзотическая природа, SPA-ритуалы, живописные бухты и гастрономические открытия.', array['Пхукет','Самуи','Бангкок','Краби'], '{"visa":"Без визы до 60 дней","flight":"~6 ч 40 мин из Ташкента","season":"Ноябрь — Март"}'::jsonb, 'Туры в Таиланд', 'Пляжный отдых на Пхукете и Самуи с комфортным перелётом.'),
  ('22222222-2222-4222-8222-222222222205', 'uz', 'Tailand', 'Pxuket, Samui va Bangkokning tropik orollari', 'Ekzotik tabiat, SPA marosimlari, go''zal ko''rfazlar va gastronomik kashfiyotlar.', array['Pxuket','Samui','Bangkok','Krabi'], '{"visa":"60 kungacha vizasiz","flight":"Toshkentdan ~6 soat 40 daqiqa","season":"Noyabr — Mart"}'::jsonb, 'Tailandga turlar', 'Pxuket va Samuida unutilmas tropik dam olish.'),
  ('22222222-2222-4222-8222-222222222205', 'en', 'Thailand', 'Tropical islands of Phuket, Samui & Bangkok', 'Emerald limestone bays, holistic wellness retreats, and vibrant street-to-fine dining.', array['Phuket','Koh Samui','Bangkok','Krabi'], '{"visa":"Visa-free up to 60 days","flight":"~6h 40m from Tashkent","season":"November — March"}'::jsonb, 'Thailand Island & City Tours', 'Curated Phuket, Samui, and Bangkok travel packages.'),

  ('22222222-2222-4222-8222-222222222206', 'ru', 'Египет', 'Шарм-эль-Шейх, Хургада и древние пирамиды Гизы', 'Красное море с коралловыми рифами, курорты All Inclusive и круизы по Нилу.', array['Шарм-эль-Шейх','Хургада','Каир','Луксор'], '{"visa":"Синайский штамп / виза по прилёте","flight":"~5 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Египет', 'Пляжный и семейный отдых в Египте.'),
  ('22222222-2222-4222-8222-222222222206', 'uz', 'Misr', 'Sharm-el-Sheyx, Xurgada va qadimiy Giza ehromlari', 'Marjon riflariga boy Qizil dengiz, All Inclusive kurortlar va Nil daryosi bo''ylab sayohatlar.', array['Sharm-el-Sheyx','Xurgada','Qohira','Luksor'], '{"visa":"Kelishda viza","flight":"Toshkentdan ~5 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Misrga turlar', 'Qizil dengiz sohillarida qulay oilaviy dam olish.'),
  ('22222222-2222-4222-8222-222222222206', 'en', 'Egypt', 'Sharm El-Sheikh, Hurghada & Giza pyramids', 'Vibrant Red Sea coral reefs, All Inclusive resorts, and timeless Nile heritage.', array['Sharm El-Sheikh','Hurghada','Cairo','Luxor'], '{"visa":"Visa on arrival","flight":"~5h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Egypt Red Sea Tours', 'Red Sea resort packages and Nile cultural journeys.'),

  ('22222222-2222-4222-8222-222222222207', 'ru', 'Грузия', 'Тбилиси, Кавказские горы, Кахетия и Батуми', 'Атмосферный старый Тбилиси, гастрономические маршруты, горнолыжный Гудаури и побережье Батуми.', array['Тбилиси','Батуми','Гудаури','Казбеги'], '{"visa":"Без визы до 365 дней","flight":"~3 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Грузию', 'Авторские и гастрономические туры по Грузии.'),
  ('22222222-2222-4222-8222-222222222207', 'uz', 'Gruziya', 'Tbilisi, Kavkaz tog''lari, Kaxetiya va Batumi', 'Qadimiy Tbilisi ko''chalari, milliy taomlar, Gudauri tog''-chang''i kurorti va Batumi sohili.', array['Tbilisi','Batumi','Gudauri','Kazbegi'], '{"visa":"365 kungacha vizasiz","flight":"Toshkentdan ~3 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Gruziyaga turlar', 'Gruziya bo''ylab madaniy va tog'' sayohatlari.'),
  ('22222222-2222-4222-8222-222222222207', 'en', 'Georgia', 'Tbilisi, Caucasus peaks & Batumi', 'Historic Tbilisi charm, culinary heritage, Gudauri ski slopes, and Black Sea resorts.', array['Tbilisi','Batumi','Gudauri','Kazbegi'], '{"visa":"Visa-free up to 365 days","flight":"~3h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Georgia & Caucasus Tours', 'Curated Tbilisi, Kazbegi, and Batumi journeys.'),

  ('22222222-2222-4222-8222-222222222208', 'ru', 'Азербайджан', 'Баку, Ичери-Шехер и горный курорт Шахдаг', 'Огни современного Баку, каспийский бульвар, оздоровительный Нафталан и альпийский Шахдаг.', array['Баку','Шахдаг','Габала','Нафталан'], '{"visa":"Без визы до 90 дней","flight":"~3 ч из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Азербайджан', 'Уикенды в Баку и оздоровительные туры.'),
  ('22222222-2222-4222-8222-222222222208', 'uz', 'Ozarbayjon', 'Boku, Icheri-Sheher va Shaxdag tog'' kurorti', 'Zamonaviy Boku, Kaspiy bo''yi, Naftalan sanatoriylari va Shaxdag tog'' dam olish maskani.', array['Boku','Shaxdag','Gabala','Naftalan'], '{"visa":"90 kungacha vizasiz","flight":"Toshkentdan ~3 soat","season":"Yil bo''yi"}'::jsonb, 'Ozarbayjonga turlar', 'Boku shahriga dam olish va sog''lomlashtirish turlari.'),
  ('22222222-2222-4222-8222-222222222208', 'en', 'Azerbaijan', 'Baku, Old City & Shahdag mountain resort', 'Caspian seafront elegance, historic Baku, wellness retreats, and mountain escapes.', array['Baku','Shahdag','Gabala','Naftalan'], '{"visa":"Visa-free up to 90 days","flight":"~3h from Tashkent","season":"Year-round"}'::jsonb, 'Azerbaijan & Baku Tours', 'Baku city breaks and Shahdag mountain retreats.'),

  ('22222222-2222-4222-8222-222222222209', 'ru', 'Саудовская Аравия', 'Джидда, Эр-Рияд и оазис Аль-Ула', 'Древний оазис Аль-Ула, курорты Красного моря и деловой Эр-Рияд.', array['Джидда','Эр-Рияд','Аль-Ула','Медина'], '{"visa":"Электронная виза","flight":"~5 ч из Ташкента","season":"Октябрь — Апрель"}'::jsonb, 'Туры в Саудовскую Аравию', 'Культурные и деловые поездки.'),
  ('22222222-2222-4222-8222-222222222209', 'uz', 'Saudiya Arabistoni', 'Jidda, Ar-Riyod va Al-Ula vohasi', 'Qadimiy Al-Ula vohasi, Qizil dengiz kurortlari va biznes Ar-Riyod.', array['Jidda','Ar-Riyod','Al-Ula','Madina'], '{"visa":"Elektron viza","flight":"Toshkentdan ~5 soat","season":"Oktyabr — Aprel"}'::jsonb, 'Saudiya Arabistoniga turlar', 'Al-Ula, Jidda va Ar-Riyod bo''ylab sayohatlar.'),
  ('22222222-2222-4222-8222-222222222209', 'en', 'Saudi Arabia', 'Jeddah, Riyadh & AlUla heritage', 'Monumental desert canyons of AlUla, cosmopolitan Riyadh, and Red Sea resorts.', array['Jeddah','Riyadh','AlUla','Madinah'], '{"visa":"eVisa available","flight":"~5h from Tashkent","season":"October — April"}'::jsonb, 'Saudi Arabia Tours', 'Luxury heritage and business journeys across Saudi Arabia.'),

  ('22222222-2222-4222-8222-222222222210', 'ru', 'Катар', 'Доха, пляжные курорты и восточная футуристика', 'Музей исламского искусства, остров Жемчужина Катара и курорты в Дохе.', array['Доха','Лусаил'], '{"visa":"Без визы до 30 дней","flight":"~3 ч 45 мин из Ташкента","season":"Октябрь — Апрель"}'::jsonb, 'Туры в Катар', 'Премиальный отдых в Дохе.'),
  ('22222222-2222-4222-8222-222222222210', 'uz', 'Qatar', 'Doha va sohil kurortlari', 'Dohadagi hashamatli mehmonxonalar, Pearl-Qatar oroli va cho''l safarilari.', array['Doha','Lusail'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~3 soat 45 daqiqa","season":"Oktyabr — Aprel"}'::jsonb, 'Qatarga turlar', 'Doha shahrida premium dam olish.'),
  ('22222222-2222-4222-8222-222222222210', 'en', 'Qatar', 'Doha & waterfront resorts', 'World-class museums, The Pearl-Qatar, and serene beach resorts in Doha.', array['Doha','Lusail'], '{"visa":"Visa-free up to 30 days","flight":"~3h 45m from Tashkent","season":"October — April"}'::jsonb, 'Qatar & Doha Tours', 'Curated city and beach escapes in Doha.'),

  ('22222222-2222-4222-8222-222222222211', 'ru', 'Малайзия', 'Куала-Лумпур и остров Лангкави', 'Гармония тропических островов Лангкави и динамичной столицы Куала-Лумпура.', array['Куала-Лумпур','Лангкави','Пенанг'], '{"visa":"Без визы до 30 дней","flight":"~7 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Малайзию', 'Комбинированные туры Куала-Лумпур + Лангкави.'),
  ('22222222-2222-4222-8222-222222222211', 'uz', 'Malayziya', 'Kuala-Lumpur va Langkavi oroli', 'Langkavining tropik sohillari va zamonaviy Kuala-Lumpur shahri.', array['Kuala-Lumpur','Langkavi','Penang'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~7 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Malayziyaga turlar', 'Kuala-Lumpur va Langkaviga sayohat paketlari.'),
  ('22222222-2222-4222-8222-222222222211', 'en', 'Malaysia', 'Kuala Lumpur & Langkawi island retreats', 'Twin-center holidays pairing Kuala Lumpur with Langkawi beaches.', array['Kuala Lumpur','Langkawi','Penang'], '{"visa":"Visa-free up to 30 days","flight":"~7h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Malaysia Tours', 'Kuala Lumpur and Langkawi luxury travel packages.'),

  ('22222222-2222-4222-8222-222222222212', 'ru', 'Индонезия (Бали)', 'Джунгли Убуда и виллы Нуса-Дуа', 'Эксклюзивные виллы среди рисовых террас Убуда и океанские курорты Бали.', array['Бали (Убуд)','Нуса-Дуа','Семиньяк','Улувату'], '{"visa":"Виза по прилёте","flight":"Стыковочный рейс ~10 ч","season":"Апрель — Октябрь"}'::jsonb, 'Туры на Бали', 'Виллы и пляжный отдых на острове Бали.'),
  ('22222222-2222-4222-8222-222222222212', 'uz', 'Indoneziya (Bali)', 'Ubud o''rmonlari va Nusa-Dua villalari', 'Ubudning yam-yashil terassalari va Nusa-Duadagi hashamatli okean kurortlari.', array['Bali (Ubud)','Nusa-Dua','Seminyak','Uluwatu'], '{"visa":"Kelishda viza","flight":"Qulay reys ~10 soat","season":"Aprel — Oktyabr"}'::jsonb, 'Baliga turlar', 'Bali orolida villalar va premium hordiq.'),
  ('22222222-2222-4222-8222-222222222212', 'en', 'Indonesia (Bali)', 'Ubud villas & Nusa Dua coastal resorts', 'Holistic jungle sanctuaries in Ubud paired with cliffside ocean resorts.', array['Ubud','Nusa Dua','Seminyak','Uluwatu'], '{"visa":"Visa on arrival","flight":"~10h connecting flight","season":"April — October"}'::jsonb, 'Bali Luxury Retreats', 'Bespoke Ubud and Nusa Dua itineraries in Bali.'),

  ('22222222-2222-4222-8222-222222222213', 'ru', 'Вьетнам', 'Остров Фукуок, Нячанг и Дананг', 'Тёплое море на острове Фукуок, семейные курорты Нячанга и впечатляющие бухты.', array['Фукуок','Нячанг','Дананг','Ханой'], '{"visa":"eVisa / без визы на Фукуок","flight":"~7 ч 20 мин из Ташкента","season":"Ноябрь — Апрель"}'::jsonb, 'Туры во Вьетнам', 'Прямые туры на Фукуок и курорты Вьетнама.'),
  ('22222222-2222-4222-8222-222222222213', 'uz', 'Vyetnam', 'Fukuok oroli, Nyachang va Danang', 'Fukuok orolidagi iliq dengiz va Nyachang oilaviy kurortlari.', array['Fukuok','Nyachang','Danang','Xanoy'], '{"visa":"eVisa / Fukuok vizasiz","flight":"Toshkentdan ~7 soat 20 daqiqa","season":"Noyabr — Aprel"}'::jsonb, 'Vyetnamga turlar', 'Fukuok va Nyachang kurortlariga dam olish turlari.'),
  ('22222222-2222-4222-8222-222222222213', 'en', 'Vietnam', 'Phu Quoc Island, Nha Trang & Danang', 'Tranquil island resorts on Phu Quoc, coastal Danang, and Ha Long cruises.', array['Phu Quoc','Nha Trang','Danang','Hanoi'], '{"visa":"eVisa / Phu Quoc exemption","flight":"~7h 20m from Tashkent","season":"November — April"}'::jsonb, 'Vietnam & Phu Quoc Tours', 'Curated Phu Quoc and Vietnam coastal escapes.'),

  ('22222222-2222-4222-8222-222222222214', 'ru', 'Италия', 'Рим, Милан, Венеция и озеро Комо', 'Классическое искусство, шопинг в Милане и виллы на озере Комо.', array['Рим','Милан','Венеция','Комо'], '{"visa":"Шенгенская виза","flight":"~7 ч из Ташкента","season":"Апрель — Октябрь"}'::jsonb, 'Туры в Италию', 'Экскурсионные и luxury-туры по Италии.'),
  ('22222222-2222-4222-8222-222222222214', 'uz', 'Italiya', 'Rim, Milan, Venetsiya va Komo ko''li', 'Klassik san''at, Milanda xaridlar va Komo ko''li bo''yidagi villalar.', array['Rim','Milan','Venetsiya','Komo'], '{"visa":"Shengen vizasi","flight":"Toshkentdan ~7 soat","season":"Aprel — Oktyabr"}'::jsonb, 'Italiyaga turlar', 'Italiya bo''ylab madaniy va eksklyuziv sayohatlar.'),
  ('22222222-2222-4222-8222-222222222214', 'en', 'Italy', 'Rome, Milan, Venice & Lake Como', 'Timeless architecture, Milan fashion, and Lake Como villas.', array['Rome','Milan','Venice','Lake Como'], '{"visa":"Schengen visa assistance","flight":"~7h from Tashkent","season":"April — October"}'::jsonb, 'Italy Signature Tours', 'Private cultural and luxury escapes across Italy.'),

  ('22222222-2222-4222-8222-222222222215', 'ru', 'Франция', 'Париж, Лазурный берег и замки Луары', 'Бутик-отели Парижа, семейный Диснейленд и отдых в Ницце и Каннах.', array['Париж','Ницца','Канны','Куршевель'], '{"visa":"Шенгенская виза","flight":"~7 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры во Францию', 'Романтические и семейные туры во Францию.'),
  ('22222222-2222-4222-8222-222222222215', 'uz', 'Fransiya', 'Parij, Moviy sohil va Luara qal''alari', 'Parij butik-mehmonxonalari, Disneylend hamda Nitssa va Kann kurortlari.', array['Parij','Nitssa','Kann','Kurshevel'], '{"visa":"Shengen vizasi","flight":"Toshkentdan ~7 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Fransiyaga turlar', 'Parij va Moviy sohil bo''ylab sayohat dasturlari.'),
  ('22222222-2222-4222-8222-222222222215', 'en', 'France', 'Paris, French Riviera & Alpine resorts', 'Haute hospitality in Paris, Disneyland escapes, Nice, and Cannes.', array['Paris','Nice','Cannes','Courchevel'], '{"visa":"Schengen visa","flight":"~7h 30m from Tashkent","season":"Year-round"}'::jsonb, 'France & Paris Tours', 'Bespoke Paris and French Riviera travel.'),

  ('22222222-2222-4222-8222-222222222216', 'ru', 'Швейцария', 'Цюрих, Женева и Швейцарские Альпы', 'Альпийские шале, оздоровительные клиники и панорамный Glacier Express.', array['Цюрих','Женева','Люцерн','Церматт'], '{"visa":"Шенгенская виза","flight":"Стыковочный рейс ~8 ч","season":"Круглый год"}'::jsonb, 'Туры в Швейцарию', 'Премиальный отдых в Альпах и городах Швейцарии.'),
  ('22222222-2222-4222-8222-222222222216', 'uz', 'Shveysariya', 'Syurix, Jeneva va Alp tog''lari', 'Alp kurortlari, Syurix va Jenevada biznes va sog''lomlashtirish safarlari.', array['Syurix','Jeneva','Lyutsern','Sermatt'], '{"visa":"Shengen vizasi","flight":"Qulay reys ~8 soat","season":"Yil bo''yi"}'::jsonb, 'Shveysariyaga turlar', 'Alp tog''lari va Shveysariya shaharlariga sayohat.'),
  ('22222222-2222-4222-8222-222222222216', 'en', 'Switzerland', 'Zurich, Geneva & Swiss Alps', 'Alpine sanctuaries, Swiss wellness clinics, and panoramic rail adventures.', array['Zurich','Geneva','Lucerne','Zermatt'], '{"visa":"Schengen visa","flight":"~8h connecting flight","season":"Year-round"}'::jsonb, 'Switzerland Alpine Tours', 'Luxury Swiss Alps and lakeside itineraries.'),

  ('22222222-2222-4222-8222-222222222217', 'ru', 'Испания', 'Барселона, Мадрид, Марбелья и Тенерифе', 'Шедевры Гауди в Барселоне, Коста-дель-Соль и Тенерифе.', array['Барселона','Мадрид','Марбелья','Тенерифе'], '{"visa":"Шенгенская виза","flight":"Стыковочный рейс ~9 ч","season":"Май — Октябрь"}'::jsonb, 'Туры в Испанию', 'Отдых в Барселоне, Марбелье и на Канарских островах.'),
  ('22222222-2222-4222-8222-222222222217', 'uz', 'Ispaniya', 'Barselona, Madrid, Marbelya va Tenerife', 'Barselonadagi Gaudi me''morchiligi, O''rta yer dengizi sohillari va Tenerife.', array['Barselona','Madrid','Marbelya','Tenerife'], '{"visa":"Shengen vizasi","flight":"Qulay reys ~9 soat","season":"May — Oktyabr"}'::jsonb, 'Ispaniyaga turlar', 'Barselona va Tenerife bo''ylab sayohat paketlari.'),
  ('22222222-2222-4222-8222-222222222217', 'en', 'Spain', 'Barcelona, Madrid, Marbella & Tenerife', 'Gaudi landmarks, Andalusian resorts, and Atlantic sunshine in Tenerife.', array['Barcelona','Madrid','Marbella','Tenerife'], '{"visa":"Schengen visa","flight":"~9h connecting flight","season":"May — October"}'::jsonb, 'Spain & Barcelona Tours', 'Barcelona, Marbella, and Tenerife travel packages.'),

  ('22222222-2222-4222-8222-222222222218', 'ru', 'Япония', 'Токио, Киото, Осака и сакура', 'Футуристический Токио, древние храмы Киото и скоростные поезда Синкансэн.', array['Токио','Киото','Осака','Фудзи'], '{"visa":"Виза (сопровождение)","flight":"~8 ч 30 мин из Ташкента","season":"Март — Май, Октябрь — Ноябрь"}'::jsonb, 'Туры в Японию', 'Авторские путешествия в Японию.'),
  ('22222222-2222-4222-8222-222222222218', 'uz', 'Yaponiya', 'Tokio, Kioto, Osaka va sakura', 'Zamonaviy Tokio, qadimiy Kioto ibodatxonalari va Shinkansen tezyurar poyezdlari.', array['Tokio','Kioto','Osaka','Fudzi'], '{"visa":"Viza (agentlik ko''magi)","flight":"Toshkentdan ~8 soat 30 daqiqa","season":"Mart — May, Oktyabr — Noyabr"}'::jsonb, 'Yaponiyaga turlar', 'Tokio va Kioto bo''ylab mualliflik turlari.'),
  ('22222222-2222-4222-8222-222222222218', 'en', 'Japan', 'Tokyo, Kyoto & Osaka', 'Neon Tokyo, historic Kyoto ryokans, Mount Fuji vistas, and Shinkansen rail.', array['Tokyo','Kyoto','Osaka','Mount Fuji'], '{"visa":"Tourist visa","flight":"~8h 30m from Tashkent","season":"March — May, October — November"}'::jsonb, 'Japan Tokyo & Kyoto Tours', 'Curated cultural journeys across Japan.'),

  ('22222222-2222-4222-8222-222222222219', 'ru', 'Южная Корея', 'Сеул, Пусан и остров Чеджу', 'Динамичный Сеул, дворцы династии Чосон и прибрежный Пусан.', array['Сеул','Пусан','Чеджу'], '{"visa":"Виза / K-ETA","flight":"~6 ч 30 мин из Ташкента","season":"Весна и Осень"}'::jsonb, 'Туры в Южную Корею', 'Экскурсионные, деловые и медицинские туры.'),
  ('22222222-2222-4222-8222-222222222219', 'uz', 'Janubiy Koreya', 'Seul, Pusan va Jeju oroli', 'Zamonaviy Seul, qadimiy saroylar va Pusan sohili.', array['Seul','Pusan','Jeju'], '{"visa":"Viza / K-ETA","flight":"Toshkentdan ~6 soat 30 daqiqa","season":"Bahor va Kuz"}'::jsonb, 'Janubiy Koreyaga turlar', 'Seul, Pusan va Jejuga sayohat dasturlari.'),
  ('22222222-2222-4222-8222-222222222219', 'en', 'South Korea', 'Seoul, Busan & Jeju Island', 'Royal palaces and cutting-edge design in Seoul alongside Busan and Jeju Island.', array['Seoul','Busan','Jeju'], '{"visa":"Visa / K-ETA","flight":"~6h 30m from Tashkent","season":"Spring & Autumn"}'::jsonb, 'South Korea Tours', 'Curated Seoul, Busan, and Jeju travel packages.'),

  ('22222222-2222-4222-8222-222222222220', 'ru', 'Казахстан', 'Алматы, Шымбулак и Астана', 'Уикенды в горах Заилийского Алатау и деловые поездки в Астану.', array['Алматы','Астана','Шымбулак'], '{"visa":"Без визы до 30 дней","flight":"~1 ч 30 мин из Ташкента","season":"Круглый год"}'::jsonb, 'Туры в Казахстан', 'Горные уикенды и корпоративные поездки в Казахстан.'),
  ('22222222-2222-4222-8222-222222222220', 'uz', 'Qozog''iston', 'Olmaota, Shimbuloq va Ostona', 'Olmaota tog''lari, Charyn kanyoni va Ostona shahriga qulay hafta oxiri turlari.', array['Olmaota','Ostona','Shimbuloq'], '{"visa":"30 kungacha vizasiz","flight":"Toshkentdan ~1 soat 30 daqiqa","season":"Yil bo''yi"}'::jsonb, 'Qozog''istonga turlar', 'Olmaota va Shimbuloqqa dam olish turlari.'),
  ('22222222-2222-4222-8222-222222222220', 'en', 'Kazakhstan', 'Almaty, Shymbulak & Astana', 'Scenic Tian Shan peaks, Charyn Canyon weekends, and corporate summits in Astana.', array['Almaty','Astana','Shymbulak'], '{"visa":"Visa-free up to 30 days","flight":"~1h 30m from Tashkent","season":"Year-round"}'::jsonb, 'Kazakhstan Weekend Tours', 'Almaty mountain escapes and Astana business travel.')
on conflict (destination_id, locale) do nothing;

-- =============================================================================
-- TOURS (6 published + 1 draft + 1 archived)
-- =============================================================================
insert into public.tours (
  id, slug, destination_id, category_id, tour_type, travel_type,
  base_price, old_price, currency, price_type, days, nights,
  start_date, end_date, available_seats,
  hotel_name, hotel_category, room_type, meal_plan,
  status, is_featured, is_special_offer, sort_order, popularity_score
) values
  (
    '33333333-3333-4333-8333-333333333301',
    'antalya-riviera-ultra-all-inclusive',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    'international', 'family',
    1290.00, 1550.00, 'USD', 'per_person', 7, 6,
    '2027-05-10', '2027-05-17', 12,
    'Maxx Royal Belek Golf Resort', '5* Deluxe', 'Suite Land / Sea View', 'Ultra All Inclusive',
    'published', true, true, 1, 98
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'dubai-modern-luxury-escape',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111105',
    'international', 'individual',
    1680.00, null, 'USD', 'per_person', 5, 4,
    '2027-02-15', '2027-02-20', 8,
    'Address Downtown Dubai', '5* Luxury', 'Premier Fountain View', 'BB (Завтраки / Breakfast)',
    'published', true, false, 2, 92
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'samarkand-bukhara-silk-road-heritage',
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111104',
    'domestic', 'group',
    490.00, 560.00, 'USD', 'per_person', 4, 3,
    '2027-04-03', '2027-04-07', 16,
    'Silk Road by Minyoun & Boutique Bukhara', '5* Boutique', 'Deluxe Heritage Room', 'HB (Завтрак и ужин)',
    'published', true, true, 3, 95
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'maldives-overwater-sanctuary',
    '22222222-2222-4222-8222-222222222204',
    '11111111-1111-4111-8111-111111111105',
    'international', 'individual',
    3450.00, 3900.00, 'USD', 'per_person', 7, 6,
    '2027-03-01', '2027-03-08', 4,
    'Emerald Maldives Resort & Spa', '5* Deluxe', 'Water Villa with Pool', 'Deluxe All Inclusive',
    'published', true, true, 4, 89
  ),
  (
    '33333333-3333-4333-8333-333333333305',
    'istanbul-cappadocia-weekend-discovery',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111107',
    'international', 'group',
    890.00, null, 'USD', 'per_person', 4, 3,
    '2027-04-18', '2027-04-22', 14,
    'Soho House Istanbul & Museum Hotel', '5* Boutique', 'Cave Suite / Heritage King', 'BB (Завтраки)',
    'published', false, false, 5, 84
  ),
  (
    '33333333-3333-4333-8333-333333333306',
    'phuket-andaman-island-adventure',
    '22222222-2222-4222-8222-222222222205',
    '11111111-1111-4111-8111-111111111103',
    'international', 'family',
    1490.00, null, 'USD', 'per_person', 8, 7,
    '2027-01-20', '2027-01-28', 10,
    'Trisara / Rosewood Phuket Partner', '5* Resort', 'Ocean View Pool Pavilion', 'BB (Завтраки)',
    'published', false, false, 6, 80
  ),
  (
    '33333333-3333-4333-8333-333333333307',
    'dubai-executive-mice-summit-draft',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111106',
    'corporate', 'group',
    2100.00, null, 'USD', 'per_person', 4, 3,
    null, null, 40,
    'JW Marriott Marquis Dubai', '5* Business', 'Executive Deluxe', 'FB (Полный пансион)',
    'draft', false, false, 7, 10
  ),
  (
    '33333333-3333-4333-8333-333333333308',
    'winter-chimgan-retreat-archived',
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111107',
    'domestic', 'family',
    320.00, null, 'USD', 'per_person', 3, 2,
    null, null, 0,
    'Le Chalet by Amirsoy', '5* Alpine', 'Timber Chalet', 'BB',
    'archived', false, false, 8, 5
  )
on conflict (slug) do nothing;

insert into public.tour_translations (
  tour_id, locale, title, city, short_description, full_description,
  included_items, excluded_items, itinerary, additional_conditions, seo_title, seo_description
) values
  (
    '33333333-3333-4333-8333-333333333301', 'ru',
    'Анталийская Ривьера: Безупречный семейный отдых',
    'Анталья / Белек',
    '7 дней в одном из лучших курортов Белека с прямым перелётом и приватным трансфером.',
    'Погрузитесь в атмосферу средиземноморской роскоши в Белеке. Вас ждут просторные сьюты, подогреваемые бассейны, авторская гастрономия и персональный ассистент на протяжении всего отдыха.',
    array['Прямой авиаперелёт Ташкент — Анталья — Ташкент','Проживание в отеле 5* Ultra All Inclusive','Индивидуальный VIP-трансфер аэропорт — отель — аэропорт','Медицинская страховка'],
    array['Личные расходы и SPA-процедуры','Дополнительные индивидуальные экскурсии'],
    '[{"day":1,"title":"Прилёт и размещение","description":"Встреча в аэропорту, VIP-трансфер в отель и приветственный ужин."},{"day":2,"title":"Отдых у моря","description":"Свободный день на частном пляже и в аквапарке курорта."},{"day":4,"title":"Морская прогулка","description":"Опциональный круиз вдоль побережья Антальи на частной яхте."},{"day":7,"title":"Вылет домой","description":"Трансфер в аэропорт и комфортный обратный перелёт."}]'::jsonb,
    'Бронирование подтверждается менеджером после уточнения актуальных тарифов авиакомпании на выбранные даты.',
    'Тур в Анталью (Белек) 5* Ultra All Inclusive',
    'Семейный тур в Анталью на 7 дней: перелёт, VIP-трансфер, отель Maxx Royal Belek.'
  ),
  (
    '33333333-3333-4333-8333-333333333301', 'uz',
    'Antaliya Rivieryasi: Mukammal oilaviy dam olish',
    'Antaliya / Belek',
    'Belekdagi eng yaxshi kurortlardan birida to''g''ridan-to''g''ri parvoz va shaxsiy transfer bilan 7 kun.',
    'Belekda O''rta yer dengizi hashamatini his qiling. Keng syuitlar, iliq basseynlar, mualliflik oshxonasi va dam olish davomida shaxsiy yordamchi sizning xizmatingizda.',
    array['Toshkent — Antaliya — Toshkent to''g''ridan-to''g''ri reysi','5* Ultra All Inclusive mehmonxonada yashash','Individual VIP-transfer','Tibbiy sug''urta'],
    array['Shaxsiy xarajatlar va SPA muolajalari','Qo''shimcha individual ekskursiyalar'],
    '[{"day":1,"title":"Kelish va joylashish","description":"Aeroportda kutib olish, mehmonxonaga VIP-transfer va kechki ovqat."},{"day":2,"title":"Dengiz bo''yida hordiq","description":"Xususiy sohil va akvaparkda erkin dam olish kuni."},{"day":7,"title":"Qaytish parvozi","description":"Aeroportga transfer va Toshkentga uchish."}]'::jsonb,
    'Bron qilish menejer tomonidan tanlangan sanalardagi aviakompaniya tariflari tekshirilgandan so''ng tasdiqlanadi.',
    'Antaliyaga oilaviy tur — Belek 5*',
    'Antaliyaga 7 kunlik premium oilaviy tur.'
  ),
  (
    '33333333-3333-4333-8333-333333333301', 'en',
    'Antalya Riviera: Signature Family Retreat',
    'Antalya / Belek',
    '7 days at one of Belek''s flagship resorts with direct flights and private transfers.',
    'Experience effortless Mediterranean hospitality in Belek featuring spacious suites, heated pools, fine dining, and dedicated concierge assistance.',
    array['Direct return flights Tashkent – Antalya','6 nights in 5* Ultra All Inclusive resort','Private VIP airport transfers','Travel medical insurance'],
    array['Personal expenses and spa treatments','Optional private yacht charters'],
    '[{"day":1,"title":"Arrival & Check-in","description":"Private airport meet & greet and VIP transfer to Belek."},{"day":2,"title":"Coastal Leisure","description":"Full day enjoying private beach cabanas and resort facilities."},{"day":7,"title":"Departure","description":"Private transfer to Antalya Airport for your return flight."}]'::jsonb,
    'Final seat availability and airfare are confirmed by your dedicated travel manager.',
    'Antalya Belek 5* Family Tour',
    '7-day luxury family holiday in Antalya with flights and VIP transfers.'
  ),

  (
    '33333333-3333-4333-8333-333333333302', 'ru',
    'Дубай: Эстетика мегаполиса и пустыни',
    'Дубай',
    '5 дней в сердце Downtown Dubai с видом на Бурдж-Халифа и авторской программой.',
    'Идеальное сочетание городского ритма и восточного гостеприимства: проживание в Downtown, вечернее сафари в премиальном кемпе и ужин на яхте по Dubai Marina.',
    array['Авиаперелёт Ташкент — Дубай — Ташкент','Проживание 4 ночи в Address Downtown 5*','Индивидуальный трансфер на автомобиле бизнес-класса','Премиальное сафари в пустыне с ужином'],
    array['Туристический налог Tourism Dirham','Билеты на смотровые площадки по желанию'],
    '[{"day":1,"title":"Прибытие в Дубай","description":"Встреча в аэропорту и заселение с видом на поющие фонтаны."},{"day":2,"title":"Downtown и Dubai Marina","description":"Прогулка по центру и вечерний круиз на яхте."},{"day":3,"title":"Пустыня Al Maha","description":"Закат в дюнах и авторский ужин под звёздами."},{"day":5,"title":"Трансфер и вылет","description":"Поздний выезд и перелёт домой."}]'::jsonb,
    'Возможна персонализация программы под деловую или семейную поездку.',
    'Luxury-тур в Дубай на 5 дней',
    'Премиальный отдых в Дубае: Address Downtown, бизнес-трансфер и сафари.'
  ),
  (
    '33333333-3333-4333-8333-333333333302', 'uz',
    'Dubay: Megapolis va cho''l estetikasi',
    'Dubay',
    'Downtown Dubai markazida Burj Xalifaga qaragan manzara bilan 5 kunlik sayohat.',
    'Shahar dinamikasi va sharqona mehmondo''stlikning mukammal uyg''unligi: biznes-klass transfer, premium cho''l safari va Dubai Marina bo''ylab yaxta sayri.',
    array['Toshkent — Dubay — Toshkent aviachiptasi','Address Downtown 5* mehmonxonasida 4 kecha','Biznes-klass transfer','Kechki ovqatli premium safari'],
    array['Tourism Dirham mahalliy solig''i','Shaxsiy xaridlar'],
    '[{"day":1,"title":"Dubayga kelish","description":"Aeroportda kutib olish va mehmonxonaga joylashish."},{"day":3,"title":"Cho''l safari","description":"Qum barxanlarida quyosh botishi va yulduzlar ostida kechki ovqat."},{"day":5,"title":"Qaytish","description":"Aeroportga transfer va uchish."}]'::jsonb,
    'Dastur oilaviy yoki biznes safarga moslashtirilishi mumkin.',
    'Dubayga 5 kunlik Luxury tur',
    'Dubay markazida hashamatli dam olish dasturi.'
  ),
  (
    '33333333-3333-4333-8333-333333333302', 'en',
    'Dubai: Skyline & Desert Sanctuary',
    'Dubai',
    '5 days in Downtown Dubai with Burj Khalifa views and curated desert experiences.',
    'Blend iconic city architecture with serene desert luxury: business-class transfers, Dubai Marina yacht evening, and a gourmet desert camp.',
    array['Return flights Tashkent – Dubai','4 nights at Address Downtown 5*','Private business-class transfers','Luxury desert safari with dinner'],
    array['Tourism Dirham local fee','Optional attraction tickets'],
    '[{"day":1,"title":"Arrival in Dubai","description":"Chauffeur pickup and check-in overlooking Dubai Fountain."},{"day":3,"title":"Desert Evening","description":"Private dunes drive and starlit dinner."},{"day":5,"title":"Departure","description":"Airport chauffeur transfer."}]'::jsonb,
    'Customizable for executive or couple travel.',
    'Dubai Luxury 5-Day Package',
    'Stay at Address Downtown with private transfers and desert dining.'
  ),

  (
    '33333333-3333-4333-8333-333333333303', 'ru',
    'Шёлковый путь: Самарканд и Бухара',
    'Самарканд — Бухара',
    'Авторское путешествие по древним столицам на скоростном поезде Afrosiyob.',
    'Четыре насыщенных дня с лучшими историками-гидами, закрытыми мастер-классами ремесленников и проживанием в бутик-отелях.',
    array['Билеты бизнес-класса на поезд Afrosiyob','Проживание 3 ночи в отелях 5* / Boutique','Персональный историк-гид и комфортный транспорт','Входные билеты во все памятники'],
    array['Обеды в локальных ресторанах','Чаевые гидам и водителям'],
    '[{"day":1,"title":"Ташкент — Самарканд","description":"Площадь Регистан, Гур-Эмир и вечерняя прогулка."},{"day":2,"title":"Самарканд — Бухара","description":"Шахи-Зинда, переезд в Бухару на Afrosiyob."},{"day":3,"title":"Сердце Бухары","description":"Арк, Пои-Калян и дегустация плова в старом городе."},{"day":4,"title":"Возвращение","description":"Свободное утро и поезд в Ташкент."}]'::jsonb,
    'Доступно круглый год для индивидуальных гостей и корпоративных делегаций.',
    'Тур в Самарканд и Бухару на 4 дня',
    'Культурный тур по Узбекистану на поезде Afrosiyob с бутик-отелями.'
  ),
  (
    '33333333-3333-4333-8333-333333333303', 'uz',
    'Ipak yo''li: Samarqand va Buxoro',
    'Samarqand — Buxoro',
    'Afrosiyob tezyurar poyezdida qadimiy poytaxtlar bo''ylab mualliflik sayohati.',
    'Eng sara tarixchi gidlar, hunarmandlar ustaxonalari va butik-mehmonxonalarda yashash bilan to''la 4 kunlik madaniy dastur.',
    array['Afrosiyob biznes-klass chiptalari','3 kecha 5* / Butik mehmonxonalarda yashash','Shaxsiy gid va qulay transport','Barcha obidalarga kirish chiptalari'],
    array['Tushliklar','Shaxsiy xarajatlar'],
    '[{"day":1,"title":"Toshkent — Samarqand","description":"Registon maydoni va Go''ri Amir maqbarasi."},{"day":2,"title":"Samarqand — Buxoro","description":"Shohi Zinda va Buxoroga Afrosiyobda yo''l olish."},{"day":4,"title":"Toshkentga qaytish","description":"Erkin tong va poyezdda qaytish."}]'::jsonb,
    'Yil davomida individual va korporativ guruhlar uchun mavjud.',
    'Samarqand va Buxoro 4 kunlik turi',
    'Afrosiyob poyezdi va butik-mehmonxonalar bilan madaniy tur.'
  ),
  (
    '33333333-3333-4333-8333-333333333303', 'en',
    'Silk Road Heritage: Samarkand & Bukhara',
    'Samarkand — Bukhara',
    'A 4-day curated cultural journey via high-speed Afrosiyob rail.',
    'Explore architectural masterpieces with scholar-guides, private artisan studio visits, and refined boutique stays.',
    array['Afrosiyob business-class rail tickets','3 nights in 5* & boutique properties','Private expert guide & chauffeur','All monument entrance fees'],
    array['Lunches at local restaurants','Personal gratuities'],
    '[{"day":1,"title":"Tashkent to Samarkand","description":"Registan Square & Gur-e-Amir at golden hour."},{"day":2,"title":"Samarkand to Bukhara","description":"Shah-i-Zinda necropolis & afternoon train to Bukhara."},{"day":4,"title":"Return to Tashkent","description":"Morning bazaar walk and return train."}]'::jsonb,
    'Available year-round for private travelers and corporate delegations.',
    'Samarkand & Bukhara 4-Day Silk Road Tour',
    'Private rail journey across Uzbekistan''s iconic Silk Road cities.'
  ),

  (
    '33333333-3333-4333-8333-333333333304', 'ru',
    'Мальдивы: Водная вилла с приватным бассейном',
    'Раа Атолл',
    '7 дней абсолютного уединения в отеле Emerald Maldives 5* Deluxe All Inclusive.',
    'Кристально чистая лагуна, снорклинг на домашнем рифе, рестораны a la carte без ограничений и перелёт на гидросамолёте.',
    array['Международный авиаперелёт','Трансфер на гидросамолёте','Проживание 6 ночей в Water Villa with Pool','Питание Deluxe All Inclusive'],
    array['Дайвинг-сертификация','Персональная фотосессия'],
    '[{"day":1,"title":"Перелёт на атолл","description":"Встреча в Мале, лаунж и трансфер на гидросамолёте."},{"day":2,"title":"Жизнь на вилле","description":"Купание в лагуне, снорклинг и ужин на пирсе."},{"day":7,"title":"Вылет","description":"Трансфер в аэропорт Мале."}]'::jsonb,
    'Специальное сезонное предложение при бронировании за 30 дней.',
    'Мальдивы — водные виллы 5* All Inclusive',
    'Роскошный тур на Мальдивы с гидросамолётом и Deluxe All Inclusive.'
  ),
  (
    '33333333-3333-4333-8333-333333333304', 'uz',
    'Maldiv orollari: Shaxsiy basseynli suv usti villasi',
    'Raa Atolli',
    'Emerald Maldives 5* Deluxe All Inclusive kurortida 7 kunlik sokin hordiq.',
    'Tiniq laguna, marjon riflarida snorkling, cheksiz a la carte restoranlar va gidrosamolyotda transfer.',
    array['Xalqaro aviachipta','Gidrosamolyotda transfer','Water Villa with Pool da 6 kecha','Deluxe All Inclusive ovqatlanish'],
    array['Dayving kurslari','Shaxsiy fotosessiya'],
    '[{"day":1,"title":"Atollga uchish","description":"Maleda kutib olish va gidrosamolyot transferi."},{"day":7,"title":"Qaytish","description":"Male aeroportiga transfer."}]'::jsonb,
    '30 kun oldin bron qilinganda maxsus mavsumiy narx.',
    'Maldiv orollari 5* suv usti villalari',
    'Deluxe All Inclusive bilan Maldiv orollariga premium sayohat.'
  ),
  (
    '33333333-3333-4333-8333-333333333304', 'en',
    'Maldives: Overwater Pool Villa Sanctuary',
    'Raa Atoll',
    '7 days of barefoot luxury at Emerald Maldives 5* Deluxe All Inclusive.',
    'Wake up above turquoise waters with a private infinity pool, unlimited a la carte dining, and scenic seaplane transfers.',
    array['International flights','Scenic seaplane transfers','6 nights in Water Villa with Pool','Deluxe All Inclusive dining'],
    array['PADI diving courses','Private photography'],
    '[{"day":1,"title":"Seaplane Arrival","description":"VIP lounge in Male followed by seaplane transfer."},{"day":7,"title":"Departure","description":"Return seaplane transfer to Male."}]'::jsonb,
    'Seasonal rate subject to resort villa allocation.',
    'Maldives Overwater Villa Package',
    '7-day Deluxe All Inclusive overwater villa retreat in the Maldives.'
  ),

  (
    '33333333-3333-4333-8333-333333333305', 'ru',
    'Стамбул и Каппадокия: Длинный уикенд',
    'Стамбул — Каппадокия',
    '4 дня контрастов: Босфор, исторические дворцы и рассвет среди скал Каппадокии.',
    'Идеальный маршрут для перезагрузки: стильные бутик-отели, авторская кухня Стамбула и утренний обзор воздушных шаров в Гёреме.',
    array['Международные и внутренние перелёты','Проживание 3 ночи в бутик-отелях','Групповые и индивидуальные экскурсии','Трансферы по маршруту'],
    array['Полёт на воздушном шаре (бронируется заранее)','Обеды и ужины'],
    '[{"day":1,"title":"Стамбул","description":"Прогулка по Галате и круиз по Босфору."},{"day":2,"title":"Перелёт в Каппадокию","description":"Подземный город и панорама заката."},{"day":4,"title":"Вылет домой","description":"Трансфер в аэропорт."}]'::jsonb,
    'Полёт на воздушном шаре зависит от погодных условий.',
    'Тур Стамбул + Каппадокия на 4 дня',
    'Яркий уикенд в Стамбуле и Каппадокии с перелётом и отелями.'
  ),
  (
    '33333333-3333-4333-8333-333333333305', 'uz',
    'Istanbul va Kapadokya: Yorqin dam olish kunlari',
    'Istanbul — Kapadokya',
    '4 kunlik sayohat: Bosfor bo''g''ozi, tarixiy saroylar va Kapadokya tongi.',
    'Qisqa ta''til uchun eng qulay marshrut: zamonaviy butik-mehmonxonalar va havo sharlari manzarasi.',
    array['Xalqaro va ichki reyslar','3 kecha butik-mehmonxonalarda','Ekskursiyalar va gid xizmati','Barcha transferlar'],
    array['Havo sharida uchish (oldindan bron)','Tushlik va kechki ovqatlar'],
    '[{"day":1,"title":"Istanbul","description":"Galata va Bosfor sayri."},{"day":2,"title":"Kapadokya","description":"Yer osti shahri va quyosh botishi."},{"day":4,"title":"Qaytish","description":"Aeroportga transfer."}]'::jsonb,
    'Havo shari parvozi ob-havo sharoitiga bog''liq.',
    'Istanbul va Kapadokya 4 kunlik turi',
    'Istanbul va Kapadokyaga unutilmas hafta oxiri sayohati.'
  ),
  (
    '33333333-3333-4333-8333-333333333305', 'en',
    'Istanbul & Cappadocia Long Weekend',
    'Istanbul — Cappadocia',
    '4 days spanning Bosphorus heritage and Cappadocia''s sculpted valleys.',
    'A compact yet unforgettable escape combining Istanbul''s vibrant quarters with cave-suite hospitality in Cappadocia.',
    array['International & domestic flights','3 nights boutique stays','Guided tours & transfers'],
    array['Hot-air balloon flight (optional add-on)','Lunches and dinners'],
    '[{"day":1,"title":"Istanbul","description":"Galata walk & Bosphorus sunset cruise."},{"day":2,"title":"Cappadocia","description":"Valleys & underground city exploration."},{"day":4,"title":"Departure","description":"Airport transfer."}]'::jsonb,
    'Balloon flights operate subject to civil aviation weather clearance.',
    'Istanbul & Cappadocia 4-Day Tour',
    'Boutique 4-day weekend escape across Istanbul and Cappadocia.'
  ),

  (
    '33333333-3333-4333-8333-333333333306', 'ru',
    'Пхукет и острова Андаманского моря',
    'Пхукет',
    '8 дней тропических открытий, морских прогулок на Пхи-Пхи и релакса в спа.',
    'Гармоничный отдых на западном побережье Пхукета с выездами на уединённые острова и лучшими закатами Андаманского моря.',
    array['Авиаперелёт Ташкент — Пхукет — Ташкент','Проживание 7 ночей в 5* курорте','Экскурсия на острова Пхи-Пхи на скоростном катере','Трансферы и страховка'],
    array['Дополнительные экскурсии','Ужины вне программы'],
    '[{"day":1,"title":"Прилёт на Пхукет","description":"Трансфер на курорт и отдых."},{"day":3,"title":"Острова Пхи-Пхи","description":"Морская прогулка и лагуна Майя Бэй."},{"day":8,"title":"Вылет","description":"Трансфер в аэропорт."}]'::jsonb,
    'Рекомендуем бронировать за 2–3 недели до вылета.',
    'Тур на Пхукет 5* на 8 дней',
    'Тропический отдых на Пхукете с экскурсией на острова Пхи-Пхи.'
  ),
  (
    '33333333-3333-4333-8333-333333333306', 'uz',
    'Pxuket va Andaman dengizi orollari',
    'Pxuket',
    '8 kunlik tropik kashfiyotlar, Pxi-Pxi orollariga sayr va SPA hordiq.',
    'Pxuketning g''arbiy sohilida sokin dam olish va Andaman dengizining go''zal orollariga sayohat.',
    array['Toshkent — Pxuket — Toshkent reysi','5* kurortda 7 kecha','Pxi-Pxi orollariga ekskursiya','Transfer va sug''urta'],
    array['Qo''shimcha ekskursiyalar','Kechki ovqatlar'],
    '[{"day":1,"title":"Pxuketga kelish","description":"Mehmonxonaga joylashish."},{"day":3,"title":"Pxi-Pxi orollari","description":"Katerda dengiz sayohati."},{"day":8,"title":"Qaytish","description":"Aeroportga transfer."}]'::jsonb,
    'Parvozdan 2–3 hafta oldin bron qilish tavsiya etiladi.',
    'Pxuketga 8 kunlik tur',
    'Pxuket va Pxi-Pxi orollariga unutilmas tropik sayohat.'
  ),
  (
    '33333333-3333-4333-8333-333333333306', 'en',
    'Phuket & Andaman Island Escape',
    'Phuket',
    '8 days of tropical island hopping, Phi Phi speedboat tours, and coastal wellness.',
    'Discover Phuket''s tranquil bays, limestone islands, and holistic Thai hospitality.',
    array['Return flights Tashkent – Phuket','7 nights in 5* coastal resort','Phi Phi islands speedboat tour','Airport transfers & insurance'],
    array['Optional excursions','Dinners outside program'],
    '[{"day":1,"title":"Phuket Arrival","description":"Resort check-in and beach leisure."},{"day":3,"title":"Phi Phi Islands","description":"Speedboat trip across emerald lagoons."},{"day":8,"title":"Departure","description":"Airport transfer."}]'::jsonb,
    'Advance booking recommended during peak dry season.',
    'Phuket 8-Day Tropical Tour',
    '8-day Phuket resort package with Phi Phi islands excursion.'
  )
on conflict (tour_id, locale) do nothing;

-- Images for seeded tours
insert into public.tour_images (tour_id, url, is_main, sort_order, alt_ru, alt_uz, alt_en) values
  ('33333333-3333-4333-8333-333333333301', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=80', true, 1, 'Курорт в Анталье', 'Antaliya kurorti', 'Antalya luxury resort'),
  ('33333333-3333-4333-8333-333333333301', 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=80', false, 2, 'Бассейн отеля в Белеке', 'Belek basseyni', 'Belek resort pool'),
  ('33333333-3333-4333-8333-333333333302', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80', true, 1, 'Панорама Дубая', 'Dubay manzarasi', 'Dubai skyline'),
  ('33333333-3333-4333-8333-333333333302', 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1400&q=80', false, 2, 'Закат в Дубае', 'Dubayda quyosh botishi', 'Dubai sunset'),
  ('33333333-3333-4333-8333-333333333303', 'https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80', true, 1, 'Регистан в Самарканде', 'Samarqand Registon', 'Registan Samarkand'),
  ('33333333-3333-4333-8333-333333333304', 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80', true, 1, 'Водная вилла на Мальдивах', 'Maldiv suv usti villasi', 'Maldives water villa'),
  ('33333333-3333-4333-8333-333333333305', 'https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1400&q=80', true, 1, 'Стамбул и Каппадокия', 'Istanbul va Kapadokya', 'Istanbul and Cappadocia'),
  ('33333333-3333-4333-8333-333333333306', 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80', true, 1, 'Пхукет и острова', 'Pxuket orollari', 'Phuket islands');

-- =============================================================================
-- REVIEWS
-- =============================================================================
insert into public.reviews (id, tour_id, author_name, author_location, rating, status, is_featured) values
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', 'Азиза Каримова', 'Ташкент', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333302', 'Тимур Рахманов', 'Самарканд', 5, 'published', true),
  ('44444444-4444-4444-8444-444444444403', '33333333-3333-4333-8333-333333333303', 'Elena & Mark Vance', 'London', 5, 'published', true)
on conflict do nothing;

insert into public.reviews_translations (review_id, locale, content, trip_label) values
  ('44444444-4444-4444-8444-444444444401', 'ru', 'Безупречная организация семейного отдыха в Белеке! Менеджер подобрал идеальный номер, встретили в аэропорту без малейших задержек.', 'Анталья • Семейный тур'),
  ('44444444-4444-4444-8444-444444444401', 'uz', 'Belekda oilaviy dam olishimiz mukammal tashkil etildi! Menejer eng qulay xonani tanlab berdi, aeroportda kechikishsiz kutib olishdi.', 'Antaliya • Oilaviy tur'),
  ('44444444-4444-4444-8444-444444444401', 'en', 'Flawless organization for our family holiday in Belek! Every transfer and hotel request was handled effortlessly.', 'Antalya • Family Tour'),

  ('44444444-4444-4444-8444-444444444402', 'ru', 'Организовывали корпоративный выезд в Дубай на 28 человек. Всё прошло на уровне пятизвёздочного консьержа — от перелётов до гала-ужина.', 'Дубай • Корпоративный выезд'),
  ('44444444-4444-4444-8444-444444444402', 'uz', 'Dubayga 28 kishilik korporativ safar tashkil qildik. Parvozlardan tortib gala-kechki ovqatgacha hammasi yuqori saviyada o''tdi.', 'Dubay • Korporativ safar'),
  ('44444444-4444-4444-8444-444444444402', 'en', 'We arranged a 28-person corporate retreat to Dubai. From flights to the gala evening, execution was five-star.', 'Dubai • Corporate Retreat'),

  ('44444444-4444-4444-8444-444444444403', 'ru', 'Самарканд и Бухара превзошли все ожидания. Потрясающий гид и очень комфортный маршрут на Afrosiyob.', 'Узбекистан • Шёлковый путь'),
  ('44444444-4444-4444-8444-444444444403', 'uz', 'Samarqand va Buxoro barcha kutganlarimizdan ham ziyoda bo''ldi. Ajoyib gid va Afrosiyobdagi qulay yo''nalish.', 'O''zbekiston • Ipak yo''li'),
  ('44444444-4444-4444-8444-444444444403', 'en', 'Samarkand and Bukhara exceeded every expectation. Scholarly guiding and seamless Afrosiyob logistics.', 'Uzbekistan • Silk Road')
on conflict (review_id, locale) do nothing;

-- =============================================================================
-- BANNERS & SITE SETTINGS & CMS PAGES
-- =============================================================================
insert into public.banners (key, image_url, link_url, sort_order, is_active, title_ru, title_uz, title_en, subtitle_ru, subtitle_uz, subtitle_en, cta_ru, cta_uz, cta_en)
values (
  'hero_main',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=80',
  '/tours',
  1,
  true,
  'Искусство продуманных путешествий',
  'Mukammal o''ylangan sayohatlar san''ati',
  'The Art of Thoughtful Travel',
  'Авторские туры для частных клиентов и безупречная организация корпоративных поездок из Узбекистана по всему миру.',
  'Xususiy mijozlar uchun mualliflik turlari va O''zbekistondan butun dunyo bo''ylab korporativ safarlarni mukammal tashkil etish.',
  'Curated holidays for discerning travelers and seamless corporate travel management worldwide.',
  'Подобрать тур',
  'Tur tanlash',
  'Explore Tours'
)
on conflict (key) do nothing;

insert into public.site_settings (key, value) values
  ('brand', '{"name":"SilkHorizon Travel","tagline_ru":"Премиальное туристическое агентство","tagline_uz":"Premium sayohat agentligi","tagline_en":"Curated Travel & Corporate Concierge","default_locale":"ru"}'::jsonb),
  ('contacts', '{"phone":"+998 71 200 45 90","phone_secondary":"+998 90 912 45 90","email":"concierge@silkhorizon.uz","address_ru":"г. Ташкент, ул. Амира Темура, 107Б, БЦ Poytaxt","address_uz":"Toshkent sh., Amir Temur ko''chasi, 107B, Poytaxt BM","address_en":"107B Amir Temur Ave, Poytaxt Business Center, Tashkent","telegram":"https://t.me/silkhorizon_travel","whatsapp":"https://wa.me/998909124590","instagram":"https://instagram.com/silkhorizon.uz","work_hours_ru":"Пн–Сб: 09:00 – 20:00","work_hours_uz":"Du–Sha: 09:00 – 20:00","work_hours_en":"Mon–Sat: 09:00 – 20:00"}'::jsonb)
on conflict (key) do nothing;

insert into public.pages (id, slug, is_published) values
  ('55555555-5555-4555-8555-555555555501', 'about', true),
  ('55555555-5555-4555-8555-555555555502', 'corporate', true),
  ('55555555-5555-4555-8555-555555555503', 'faq', true),
  ('55555555-5555-4555-8555-555555555504', 'privacy', true),
  ('55555555-5555-4555-8555-555555555505', 'terms', true)
on conflict (slug) do nothing;

insert into public.page_translations (page_id, locale, title, subtitle, content, seo_title, seo_description) values
  ('55555555-5555-4555-8555-555555555501', 'ru', 'О компании SilkHorizon', '12 лет создаём путешествия без компромиссов', '{"history":"Основанная в Ташкенте команда экспертов, объединяющая международный опыт гостеприимства и глубокое знание маршрутов Центральной Азии.","mission":"Освободить клиентов от организационной рутины, оставив только вдохновение от дороги.","values":["Персональный куратор на каждом этапе","Проверенные отели и партнёры","Прозрачные условия без скрытых доплат"]}'::jsonb, 'О компании SilkHorizon Travel', 'История, миссия, команда и достижения агентства SilkHorizon Travel.'),
  ('55555555-5555-4555-8555-555555555501', 'uz', 'SilkHorizon kompaniyasi haqida', '12 yildan beri murosasiz sayohatlar yaratamiz', '{"history":"Toshkentda tashkil etilgan tajribali mutaxassislar jamoasi xalqaro mehmondo''stlik standartlarini Markaziy Osiyo bo''yicha chuqur bilim bilan birlashtiradi.","mission":"Mijozlarni tashkiliy tashvishlardan xalos etib, faqat sayohat zavqini taqdim etish.","values":["Har bir bosqichda shaxsiy kurator","Sinovdan o''tgan mehmonxonalar","Yashirin to''lovlarsiz shaffof shartlar"]}'::jsonb, 'Kompaniya haqida — SilkHorizon', 'SilkHorizon Travel agentligining tarixi, missiyasi va yutuqlari.'),
  ('55555555-5555-4555-8555-555555555501', 'en', 'About SilkHorizon', '12 years of uncompromising travel curation', '{"history":"Founded in Tashkent, our team blends international hospitality standards with deep expertise across outbound and Silk Road journeys.","mission":"Remove logistical friction so every journey feels effortless.","values":["Dedicated travel curator","Vetted partner hotels & airlines","Transparent pricing and terms"]}'::jsonb, 'About SilkHorizon Travel', 'Our story, mission, team, and achievements.')
on conflict (page_id, locale) do nothing;
