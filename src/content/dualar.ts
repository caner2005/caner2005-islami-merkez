export type Dua = { ad: string; ar: string; ok: string; an: string; k: string; adet?: string }
const KURSI: Dua = { ad: 'Âyetü\'l-Kürsî', ar: 'اللّٰهُ لَا إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ…', ok: 'Allâhu lâ ilâhe illâ hüve\'l-hayyu\'l-kayyûm…', an: 'Bakara Suresi 255. ayetin tamamını Kur\'an bölümünden okuyabilirsiniz.', k: 'Kur\'an, Bakara 2:255; fazileti için: Nesâî, es-Sünenü\'l-kübrâ, Amelü\'l-yevm ve\'l-leyle', adet: '1 kez' }
export const DUALAR: Record<'gunluk' | 'namazda' | 'sabah' | 'namaz', Dua[]> = {
  gunluk: [
    { ad: 'Yemeğe başlarken', ar: 'بِسْمِ اللّٰهِ', ok: 'Bismillâh', an: 'Allah\'ın adıyla.', k: 'Buhârî, Et\'ime 2; Müslim, Eşribe 108. Unutulursa: “Bismillâhi evvelehû ve âhirahû” (Ebû Dâvûd, Et\'ime 15; Tirmizî, Et\'ime 47)' },
    { ad: 'Yemekten sonra', ar: 'الْحَمْدُ لِلّٰهِ الَّذ۪ي أَطْعَمَن۪ي هٰذَا وَرَزَقَن۪يهِ مِنْ غَيْرِ حَوْلٍ مِنّ۪ي وَلَا قُوَّةٍ', ok: 'Elhamdü lillâhillezî et\'amenî hâzâ ve rezakanîhi min ğayri havlin minnî ve lâ kuvveh', an: 'Bana bu yemeği yediren ve benden hiçbir güç ve kuvvet olmaksızın onu bana rızık olarak veren Allah\'a hamdolsun.', k: 'Ebû Dâvûd, Libâs 1; Tirmizî, Daavât 56' },
    { ad: 'Uyumadan önce', ar: 'بِاسْمِكَ اللّٰهُمَّ أَمُوتُ وَأَحْيَا', ok: 'Bismike\'llâhümme emûtü ve ahyâ', an: 'Allah\'ım! Senin adınla ölür (uyur) ve dirilirim (uyanırım).', k: 'Buhârî, Daavât 7, 16' },
    { ad: 'Uyanınca', ar: 'الْحَمْدُ لِلّٰهِ الَّذ۪ي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', ok: 'Elhamdü lillâhillezî ahyânâ ba\'de mâ emâtenâ ve ileyhi\'n-nüşûr', an: 'Bizi öldürdükten (uyuttuktan) sonra dirilten (uyandıran) Allah\'a hamdolsun. Dönüş O\'nadır.', k: 'Buhârî, Daavât 7' },
    { ad: 'Evden çıkarken', ar: 'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ', ok: 'Bismillâhi tevekkeltü ala\'llâh, ve lâ havle ve lâ kuvvete illâ billâh', an: 'Allah\'ın adıyla. Allah\'a tevekkül ettim. Güç ve kuvvet ancak Allah\'tandır.', k: 'Ebû Dâvûd, Edeb 103; Tirmizî, Daavât 34' },
    { ad: 'Tuvalete girerken', ar: 'اللّٰهُمَّ إِنّ۪ي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ', ok: 'Allâhümme innî e\'ûzü bike mine\'l-hubusi ve\'l-habâis', an: 'Allah\'ım! Erkek ve dişi şeytanların şerrinden sana sığınırım.', k: 'Buhârî, Vudû 9; Müslim, Hayz 122' },
    { ad: 'Tuvaletten çıkarken', ar: 'غُفْرَانَكَ', ok: 'Ğufrâneke', an: '(Allah\'ım!) Bağışlamanı dilerim.', k: 'Ebû Dâvûd, Tahâret 17; Tirmizî, Tahâret 5' },
    { ad: 'Binite binerken / yolculukta', ar: 'سُبْحَانَ الَّذ۪ي سَخَّرَ لَنَا هٰذَا وَمَا كُنَّا لَهُ مُقْرِن۪ينَ وَإِنَّا إِلٰى رَبِّنَا لَمُنْقَلِبُونَ', ok: 'Sübhânellezî sahhara lenâ hâzâ ve mâ künnâ lehû mukrinîn. Ve innâ ilâ rabbinâ le-munkalibûn', an: 'Bunu bizim hizmetimize veren Allah\'ın şanı yücedir. Yoksa biz bunların üstesinden gelemezdik. Şüphesiz biz Rabbimize döneceğiz.', k: 'Kur\'an, Zuhruf 43:13-14; Müslim, Hac 425' },
    { ad: 'Dünya ve âhiret iyiliği için', ar: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', ok: 'Rabbenâ âtinâ fi\'d-dünyâ haseneten ve fi\'l-âhireti haseneten ve kınâ azâbe\'n-nâr', an: 'Rabbimiz! Bize dünyada iyilik ver, âhirette de iyilik ver ve bizi cehennem azabından koru.', k: 'Kur\'an, Bakara 2:201' },
    { ad: 'İlim için', ar: 'رَبِّ زِدْن۪ي عِلْمًا', ok: 'Rabbi zidnî ilmâ', an: 'Rabbim! İlmimi artır.', k: 'Kur\'an, Tâhâ 20:114' },
    { ad: 'Anne baba için', ar: 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَان۪ي صَغ۪يرًا', ok: 'Rabbi\'rhamhümâ kemâ rabbeyânî sağîrâ', an: 'Rabbim! Onlar beni küçükken nasıl yetiştirdilerse, sen de onlara öyle merhamet et.', k: 'Kur\'an, İsrâ 17:24' },
    { ad: 'Musibet anında', ar: 'إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ', ok: 'İnnâ lillâhi ve innâ ileyhi râci\'ûn', an: 'Biz Allah\'a aidiz ve O\'na döneceğiz.', k: 'Kur\'an, Bakara 2:156; Müslim, Cenâiz 3-4' },
    { ad: 'Elbise giyerken', ar: 'اَلْحَمْدُ لِلّٰهِ الَّذ۪ي كَسَان۪ي هٰذَا وَرَزَقَن۪يهِ مِنْ غَيْرِ حَوْلٍ مِنّ۪ي وَلَا قُوَّةٍ', ok: 'Elhamdü lillâhillezî kesânî hâzâ ve rezakanîhi min ğayri havlin minnî ve lâ kuvveh', an: 'Bunu bana giydiren ve benden hiçbir güç ve kuvvet olmaksızın onu bana rızık olarak veren Allah\'a hamdolsun.', k: 'Ebû Dâvûd, Libâs 1' },
    { ad: 'Mescide girerken', ar: 'اَللّٰهُمَّ افْتَحْ ل۪ي أَبْوَابَ رَحْمَتِكَ', ok: 'Allâhümme\'ftah lî ebvâbe rahmetik', an: 'Allah\'ım! Bana rahmetinin kapılarını aç.', k: 'Müslim, Müsâfirîn 68' },
    { ad: 'Mescitten çıkarken', ar: 'اَللّٰهُمَّ إِنّ۪ي أَسْأَلُكَ مِنْ فَضْلِكَ', ok: 'Allâhümme innî es\'elüke min fadlik', an: 'Allah\'ım! Senden lütfunu isterim.', k: 'Müslim, Müsâfirîn 68' },
    { ad: 'Ezandan sonra', ar: 'اَللّٰهُمَّ رَبَّ هٰذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ اٰتِ مُحَمَّدًا الْوَس۪يلَةَ وَالْفَض۪يلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذ۪ي وَعَدْتَهُ', ok: 'Allâhümme rabbe hâzihi\'d-da\'veti\'t-tâmmeti ve\'s-salâti\'l-kâimeti âti Muhammedeni\'l-vesîlete ve\'l-fadîleh, veb\'ashü makâmen mahmûdeni\'llezî vaadteh', an: 'Ey bu eksiksiz davetin ve kılınacak namazın Rabbi olan Allah\'ım! Muhammed\'e vesîleyi ve fazileti ver; onu vaat ettiğin makâm-ı mahmûda ulaştır.', k: 'Buhârî, Ezân 8' },
    { ad: 'Hapşırınca', ar: 'اَلْحَمْدُ لِلّٰهِ', ok: 'Elhamdülillâh (duyan: “Yerhamükellâh”)', an: 'Hamd Allah\'adır. Duyan kişi “Allah sana merhamet etsin” der.', k: 'Buhârî, Edeb 126' },
    { ad: 'Öfkelenince', ar: 'أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّج۪يمِ', ok: 'E\'ûzü billâhi mine\'ş-şeytâni\'r-racîm', an: 'Kovulmuş şeytanın şerrinden Allah\'a sığınırım.', k: 'Buhârî, Edeb 76; Müslim, Birr 109' },
    { ad: 'Sıkıntı ve keder anında', ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ الْعَظ۪يمُ الْحَل۪يمُ لَا إِلٰهَ إِلَّا اللّٰهُ رَبُّ الْعَرْشِ الْعَظ۪يمِ لَا إِلٰهَ إِلَّا اللّٰهُ رَبُّ السَّمٰوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَر۪يمِ', ok: 'Lâ ilâhe illallâhu\'l-azîmü\'l-halîm, lâ ilâhe illallâhu rabbü\'l-arşi\'l-azîm, lâ ilâhe illallâhu rabbü\'s-semâvâti ve rabbü\'l-ardı ve rabbü\'l-arşi\'l-kerîm', an: 'Azîm ve Halîm olan Allah\'tan başka ilah yoktur. Büyük Arş\'ın Rabbi Allah\'tan başka ilah yoktur. Göklerin, yerin ve değerli Arş\'ın Rabbi Allah\'tan başka ilah yoktur.', k: 'Buhârî, Daavât 27; Müslim, Zikir 83' },
    { ad: 'Endişe, borç ve tembellikten korunma', ar: 'اَللّٰهُمَّ إِنّ۪ي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ وَالْبُخْلِ وَالْجُبْنِ وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ', ok: 'Allâhümme innî e\'ûzü bike mine\'l-hemmi ve\'l-hazen, ve\'l-aczi ve\'l-kesel, ve\'l-buhli ve\'l-cübn, ve dale\'i\'d-deyni ve ğalebeti\'r-ricâl', an: 'Allah\'ım! Kaygıdan, üzüntüden, acizlikten, tembellikten, cimrilikten, korkaklıktan, borç yükünden ve insanların baskısından sana sığınırım.', k: 'Buhârî, Daavât 36' },
    { ad: 'Af ve âfiyet duası', ar: 'اَللّٰهُمَّ إِنّ۪ي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْاٰخِرَةِ', ok: 'Allâhümme innî es\'elüke\'l-afve ve\'l-âfiyete fi\'d-dünyâ ve\'l-âhirah', an: 'Allah\'ım! Senden dünyada ve âhirette af ve âfiyet dilerim.', k: 'Ebû Dâvûd, Edeb 101; İbn Mâce, Dua 14' },
    { ad: 'Kalbin dinde sebatı için', ar: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْب۪ي عَلٰى د۪ينِكَ', ok: 'Yâ mukallibe\'l-kulûb, sebbit kalbî alâ dînik', an: 'Ey kalpleri halden hale çeviren Allah\'ım! Kalbimi dinin üzere sabit kıl.', k: 'Tirmizî, Kader 7' },
    { ad: 'Kadir gecesi duası', ar: 'اَللّٰهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنّ۪ي', ok: 'Allâhümme inneke afüvvün tühibbü\'l-afve fa\'fü annî', an: 'Allah\'ım! Sen affedicisin, affetmeyi seversin; beni affet.', k: 'Tirmizî, Daavât 84; İbn Mâce, Dua 5' },
    { ad: 'İftar duası', ar: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللّٰهُ', ok: 'Zehebe\'z-zameü ve\'btelleti\'l-urûku ve sebete\'l-ecru inşâallâh', an: 'Susuzluk gitti, damarlar ıslandı; Allah dilerse sevap da sabit oldu.', k: 'Ebû Dâvûd, Savm 22' },
    { ad: 'Hasta ziyaretinde', ar: 'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللّٰهُ', ok: 'Lâ be\'se, tahûrun inşâallâh', an: 'Zararı yok; Allah dilerse (bu hastalık günahlardan) temizlenmedir.', k: 'Buhârî, Menâkıb 25' },
    { ad: 'Yağmur yağarken', ar: 'اَللّٰهُمَّ صَيِّبًا نَافِعًا', ok: 'Allâhümme sayyiben nâfi\'â', an: 'Allah\'ım! Faydalı bir yağmur eyle.', k: 'Buhârî, İstiskâ 23' },
    { ad: 'Yolcuyu uğurlarken', ar: 'أَسْتَوْدِعُ اللّٰهَ د۪ينَكَ وَأَمَانَتَكَ وَخَوَات۪يمَ عَمَلِكَ', ok: 'Estevdi\'ullâhe dîneke ve emâneteke ve havâtîme amelik', an: 'Dinini, emanetini ve amellerinin sonunu Allah\'a emanet ediyorum.', k: 'Ebû Dâvûd, Cihâd 80; Tirmizî, Daavât 44' },
    { ad: 'Kabir ziyaretinde', ar: 'اَلسَّلَامُ عَلَيْكُمْ أَهْلَ الدِّيَارِ مِنَ الْمُؤْمِن۪ينَ وَالْمُسْلِم۪ينَ وَإِنَّا إِنْ شَاءَ اللّٰهُ بِكُمْ لَلَاحِقُونَ نَسْأَلُ اللّٰهَ لَنَا وَلَكُمُ الْعَافِيَةَ', ok: 'Esselâmü aleyküm ehle\'d-diyâri mine\'l-mü\'minîne ve\'l-müslimîn, ve innâ inşâallâhu biküm le-lâhikûn, nes\'elullâhe lenâ ve lekümü\'l-âfiyeh', an: 'Ey bu diyarın mümin ve Müslüman sakinleri! Size selam olsun. Allah dilerse biz de size katılacağız. Allah\'tan bizim ve sizin için âfiyet dileriz.', k: 'Müslim, Cenâiz 104' },
  ],
  namazda: [
    { ad: 'Sübhâneke', ar: 'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ', ok: 'Sübhâneke\'llâhümme ve bi-hamdik, ve tebârakesmük, ve teâlâ ceddük, ve lâ ilâhe ğayruk', an: 'Allah\'ım! Seni her türlü eksiklikten uzak tutar, hamdinle överim. Adın mübarektir, şanın yücedir. Senden başka ilah yoktur.', k: 'Ebû Dâvûd, Salât 122; Tirmizî, Salât 65. Cenaze namazında “ve celle senâük” eklenir.', adet: 'İftitah tekbirinden sonra' },
    { ad: 'Ettehiyyâtü (Tahiyyât)', ar: 'اَلتَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ اَلسَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ اَلسَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِح۪ينَ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', ok: 'Ettehiyyâtü lillâhi ve\'s-salevâtü ve\'t-tayyibât. Esselâmü aleyke eyyühe\'n-nebiyyü ve rahmetullâhi ve berakâtüh. Esselâmü aleynâ ve alâ ibâdillâhi\'s-sâlihîn. Eşhedü en lâ ilâhe illallâh, ve eşhedü enne Muhammeden abdühû ve resûlüh', an: 'Bütün tazimler, dualar ve güzel sözler Allah\'a mahsustur. Ey Peygamber! Allah\'ın selamı, rahmeti ve bereketi senin üzerine olsun. Selam bizim ve Allah\'ın salih kullarının üzerine olsun. Şahitlik ederim ki Allah\'tan başka ilah yoktur ve yine şahitlik ederim ki Muhammed O\'nun kulu ve elçisidir.', k: 'Buhârî, Ezân 148; Müslim, Salât 55', adet: 'Her oturuşta' },
    { ad: 'Allâhümme Salli', ar: 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاه۪يمَ وَعَلٰى اٰلِ إِبْرَاه۪يمَ إِنَّكَ حَم۪يدٌ مَج۪يدٌ', ok: 'Allâhümme salli alâ Muhammedin ve alâ âli Muhammed, kemâ salleyte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd', an: 'Allah\'ım! İbrâhim\'e ve âilesine rahmet ettiğin gibi Muhammed\'e ve âilesine de rahmet et. Şüphesiz sen övülmeye layıksın, şanı yücesin.', k: 'Buhârî, Enbiyâ 10; Müslim, Salât 66', adet: 'Son oturuşta' },
    { ad: 'Allâhümme Bârik', ar: 'اَللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى اٰلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى إِبْرَاه۪يمَ وَعَلٰى اٰلِ إِبْرَاه۪يمَ إِنَّكَ حَم۪يدٌ مَج۪يدٌ', ok: 'Allâhümme bârik alâ Muhammedin ve alâ âli Muhammed, kemâ bârekte alâ İbrâhîme ve alâ âli İbrâhîm, inneke hamîdün mecîd', an: 'Allah\'ım! İbrâhim\'i ve âilesini mübarek kıldığın gibi Muhammed\'i ve âilesini de mübarek kıl. Şüphesiz sen övülmeye layıksın, şanı yücesin.', k: 'Buhârî, Enbiyâ 10; Müslim, Salât 66', adet: 'Son oturuşta' },
    { ad: 'Rabbenâ âtinâ', ar: 'رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', ok: 'Rabbenâ âtinâ fi\'d-dünyâ haseneten ve fi\'l-âhireti haseneten ve kınâ azâbe\'n-nâr', an: 'Rabbimiz! Bize dünyada iyilik ver, âhirette de iyilik ver ve bizi cehennem azabından koru.', k: 'Kur\'an, Bakara 2:201', adet: 'Son oturuşta' },
    { ad: 'Rabbenâğfirlî', ar: 'رَبَّنَا اغْفِرْ ل۪ي وَلِوَالِدَيَّ وَلِلْمُؤْمِن۪ينَ يَوْمَ يَقُومُ الْحِسَابُ', ok: 'Rabbenağfirlî ve li-vâlideyye ve li\'l-mü\'minîne yevme yekûmü\'l-hisâb', an: 'Rabbimiz! Hesap gününde beni, anne babamı ve bütün müminleri bağışla.', k: 'Kur\'an, İbrâhîm 14:41', adet: 'Son oturuşta' },
    { ad: 'Kunut duaları', ar: 'اَللّٰهُمَّ إِنَّا نَسْتَع۪ينُكَ وَنَسْتَغْفِرُكَ وَنَسْتَهْد۪يكَ وَنُؤْمِنُ بِكَ وَنَتُوبُ إِلَيْكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْن۪ي عَلَيْكَ الْخَيْرَ كُلَّهُ نَشْكُرُكَ وَلَا نَكْفُرُكَ وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ ۞ اَللّٰهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلّ۪ي وَنَسْجُدُ وَإِلَيْكَ نَسْعٰى وَنَحْفِدُ نَرْجُو رَحْمَتَكَ وَنَخْشٰى عَذَابَكَ إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ', ok: 'Allâhümme innâ nesteînüke ve nestağfirüke ve nestehdîk, ve nü\'minü bike ve netûbü ileyk, ve netevekkelü aleyk, ve nüsnî aleyke\'l-hayra küllehû neşkürük, ve lâ nekfürüke ve nahleu ve netrükü men yefcürük. — Allâhümme iyyâke na\'büdü ve leke nüsallî ve nescüdü ve ileyke nes\'â ve nahfidü nercû rahmeteke ve nahşâ azâbeke inne azâbeke bi\'l-küffâri mülhık', an: 'Allah\'ım! Senden yardım, bağışlanma ve hidayet dileriz. Sana inanır, sana tövbe eder, sana dayanırız. Bütün hayırlarla seni överiz, sana şükreder, nankörlük etmeyiz. Sana karşı geleni bırakır, ondan uzaklaşırız. — Allah\'ım! Yalnız sana kulluk eder, senin için namaz kılar ve secde ederiz. Sana koşar, sana yaklaşmaya çalışırız. Rahmetini umar, azabından korkarız. Şüphesiz senin azabın kâfirlere ulaşacaktır.', k: 'Rivayeti Hz. Ömer\'e dayanır: İbn Ebî Şeybe, el-Musannef; Beyhakî, es-Sünenü\'l-kübrâ. Hanefî mezhebinde vitir namazının üçüncü rekâtında okunur.', adet: 'Vitir namazında' },
  ],
  sabah: [
    KURSI,
    { ad: 'İhlâs, Felak ve Nâs sureleri', ar: 'قُلْ هُوَ اللّٰهُ أَحَدٌ… / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ… / قُلْ أَعُوذُ بِرَبِّ النَّاسِ…', ok: 'Kul hüvallâhü ehad… / Kul e\'ûzü bi-rabbi\'l-felak… / Kul e\'ûzü bi-rabbi\'n-nâs…', an: 'Kur\'an\'ın son üç suresi. Metni Kur\'an bölümünde 112-114. surelerdir.', k: 'Ebû Dâvûd, Edeb 101; Tirmizî, Daavât 117', adet: 'Sabah ve akşam 3\'er kez' },
    { ad: 'Seyyidü\'l-İstiğfâr', ar: 'اللّٰهُمَّ أَنْتَ رَبّ۪ي لَا إِلٰهَ إِلَّا أَنْتَ خَلَقْتَن۪ي وَأَنَا عَبْدُكَ وَأَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ لَكَ بِذَنْب۪ي فَاغْفِرْ ل۪ي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', ok: 'Allâhümme ente rabbî, lâ ilâhe illâ ente, halaktenî ve ene abdük, ve ene alâ ahdike ve va\'dike me\'stata\'tü, e\'ûzü bike min şerri mâ sana\'tü, ebû\'ü leke bi-ni\'metike aleyye, ve ebû\'ü leke bi-zenbî, fağfirlî, fe-innehû lâ yağfiru\'z-zünûbe illâ ente', an: 'Allah\'ım! Sen benim Rabbimsin. Senden başka ilah yoktur. Beni sen yarattın, ben senin kulunum. Gücüm yettiğince sana verdiğim söz ve ahdin üzerindeyim. Yaptıklarımın şerrinden sana sığınırım. Bana verdiğin nimetleri ikrar ederim, günahımı da itiraf ederim. Beni bağışla; çünkü günahları ancak sen bağışlarsın.', k: 'Buhârî, Daavât 2, 16', adet: 'Sabah ve akşam 1 kez' },
    { ad: 'Koruma duası', ar: 'بِسْمِ اللّٰهِ الَّذ۪ي لَا يَضُرُّ مَعَ اسْمِه۪ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّم۪يعُ الْعَل۪يمُ', ok: 'Bismillâhillezî lâ yedurru ma\'asmihî şey\'ün fi\'l-ardı ve lâ fi\'s-semâ\' ve hüve\'s-semî\'u\'l-alîm', an: 'İsmi anıldığında yerde ve gökte hiçbir şeyin zarar veremediği Allah\'ın adıyla. O her şeyi işiten ve bilendir.', k: 'Ebû Dâvûd, Edeb 101; Tirmizî, Daavât 13', adet: 'Sabah ve akşam 3 kez' },
    { ad: 'Rıza zikri', ar: 'رَض۪يتُ بِاللّٰهِ رَبًّا وَبِالْإِسْلَامِ د۪ينًا وَبِمُحَمَّدٍ نَبِيًّا', ok: 'Radîtü billâhi rabben ve bi\'l-İslâmi dînen ve bi-Muhammedin nebiyyâ', an: 'Rab olarak Allah\'tan, din olarak İslam\'dan, peygamber olarak Hz. Muhammed\'den razı oldum.', k: 'Ebû Dâvûd, Edeb 101; Tirmizî, Daavât 12', adet: 'Sabah ve akşam 3 kez' },
    { ad: 'Tesbih ve hamd', ar: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِه۪', ok: 'Sübhânallâhi ve bi-hamdihî', an: 'Allah\'ı hamd ile tesbih ederim.', k: 'Müslim, Zikir 28 (No: 2692)', adet: 'Sabah ve akşam 100 kez' },
  ],
  namaz: [
    { ad: 'İstiğfar ve selam duası', ar: 'أَسْتَغْفِرُ اللّٰهَ (٣) اللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', ok: 'Estağfirullâh (3 kez). Allâhümme ente\'s-selâmu ve minke\'s-selâm, tebârekte yâ ze\'l-celâli ve\'l-ikrâm', an: 'Allah\'tan bağışlanma dilerim. Allah\'ım! Sen selamsın, selamet sendendir. Ey celal ve ikram sahibi! Sen yücesin.', k: 'Müslim, Mesâcid 135 (No: 591)', adet: 'Selamdan hemen sonra' },
    KURSI,
    { ad: 'Tesbihat (33-33-33)', ar: 'سُبْحَانَ اللّٰهِ · اَلْحَمْدُ لِلّٰهِ · اَللّٰهُ أَكْبَرُ', ok: 'Sübhânallâh (33) · Elhamdülillâh (33) · Allâhu ekber (33)', an: 'Allah her türlü eksiklikten münezzehtir · Hamd Allah\'adır · Allah en büyüktür.', k: 'Müslim, Mesâcid 146 (No: 597)', adet: 'Her biri 33 kez' },
    { ad: 'Tevhid ile tamamlama', ar: 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَر۪يكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَد۪يرٌ', ok: 'Lâ ilâhe illallâhu vahdehû lâ şerîke leh, lehü\'l-mülkü ve lehü\'l-hamdü ve hüve alâ külli şey\'in kadîr', an: 'Allah\'tan başka ilah yoktur; O tektir, ortağı yoktur. Mülk O\'nundur, hamd O\'nadır. O her şeye kadirdir.', k: 'Müslim, Mesâcid 146 (No: 597)', adet: '1 kez (100\'e tamamlar)' },
    { ad: 'Zikir ve şükür duası', ar: 'اللّٰهُمَّ أَعِنّ۪ي عَلٰى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', ok: 'Allâhümme e\'innî alâ zikrike ve şükrike ve husni ibâdetik', an: 'Allah\'ım! Seni anmak, sana şükretmek ve sana güzelce ibadet etmek için bana yardım et.', k: 'Ebû Dâvûd, Vitir 26 (No: 1522); Nesâî, Sehv 60' },
  ],
}
export const ZIKIRLER = ['Sübhânallâh', 'Elhamdülillâh', 'Allâhu ekber', 'Lâ ilâhe illallâh', 'Estağfirullâh', 'Sübhânallâhi ve bihamdihî', 'Allâhümme salli alâ Muhammed']

// Kur'an'dan dualar: [başlık, sure, ilk ayet, son ayet] — metin Kur'an verisinden alınır
export const KURAN_DUALARI: [string, number, number, number][] = [
  ['Amelimizi kabul et (Hz. İbrâhim ve İsmâil)', 2, 127, 128], ['Dünya ve âhiret iyiliği', 2, 201, 201], ['Sabır ve sebat', 2, 250, 250], ['Bakara suresinin son duası', 2, 286, 286],
  ['Kalplerimizi kaydırma', 3, 8, 8], ['Bağışlanma ve korunma', 3, 16, 16], ['Hayırlı nesil (Hz. Zekeriyyâ)', 3, 38, 38], ['Şahitlerle beraber yaz', 3, 53, 53],
  ['Günahlarımızı bağışla, ayaklarımızı sabit kıl', 3, 147, 147], ['Ulü\'l-elbâbın duası', 3, 191, 194], ['Hz. Âdem ve Havvâ\'nın tövbesi', 7, 23, 23], ['Sabır ve Müslüman olarak can verme', 7, 126, 126],
  ['Zalimlerden kurtuluş', 10, 85, 86], ['Hz. Nûh\'un bağışlanma duası', 11, 47, 47], ['Hz. Yûsuf\'un duası', 12, 101, 101], ['Namaz kılanlardan eyle (Hz. İbrâhim)', 14, 40, 41],
  ['Anne baba için', 17, 24, 24], ['Doğrulukla girip çıkmak', 17, 80, 80], ['Ashâb-ı Kehf\'in duası', 18, 10, 10], ['Hz. Mûsâ: Göğsümü genişlet', 20, 25, 28],
  ['İlmimi artır', 20, 114, 114], ['Hz. Eyyûb\'un duası', 21, 83, 83], ['Hz. Yûnus\'un duası', 21, 87, 87], ['Beni yalnız bırakma (Hz. Zekeriyyâ)', 21, 89, 89],
  ['Mübarek bir yere indir', 23, 29, 29], ['Şeytanların vesveselerinden korunma', 23, 97, 98], ['Bağışla ve merhamet et', 23, 118, 118], ['Cehennem azabından korunma', 25, 65, 66],
  ['Göz aydınlığı eş ve çocuklar', 25, 74, 74], ['Salihlere kat (Hz. İbrâhim)', 26, 83, 85], ['Şükre muvaffak kıl (Hz. Süleymân)', 27, 19, 19], ['Hz. Mûsâ: Hayra muhtacım', 28, 24, 24],
  ['Anne baba ve nesil için şükür', 46, 15, 15], ['Mümin kardeşlerimiz için', 59, 10, 10], ['Nurumuzu tamamla', 66, 8, 8], ['Hz. Nûh: Beni ve anne babamı bağışla', 71, 28, 28],
  ["Fâtiha duası", 1, 5, 7],
  ["Meleklerin sözü", 2, 32, 32],
  ["Mülkün sahibi Allah", 3, 26, 27],
  ["Rabbimiz, sözünden dönmezsin", 3, 9, 9],
  ["Allah bize yeter", 3, 173, 173],
  ["Zulümden kurtuluş", 4, 75, 75],
  ["Bizi şahitlerle yaz", 5, 83, 83],
  ["Hz. Îsâ'nın sofra duası", 5, 114, 114],
  ["Yüzümü Rabbime çevirdim (Hz. İbrâhim)", 6, 79, 79],
  ["Hayatım ve ölümüm Allah içindir", 6, 162, 163],
  ["Bizi zalimlerle bir araya koyma", 7, 47, 47],
  ["Beni ve kardeşimi bağışla (Hz. Mûsâ)", 7, 151, 151],
  ["Bize iyilik yaz (Hz. Mûsâ)", 7, 156, 156],
  ["Allah bana yeter", 9, 129, 129],
  ["Cennet ehlinin duası", 10, 10, 10],
  ["En hayırlı koruyucu (Hz. Yâkub)", 12, 64, 64],
  ["Derdimi Allah'a açarım (Hz. Yâkub)", 12, 86, 86],
  ["Güvenli belde duası (Hz. İbrâhim)", 14, 35, 35],
  ["Gizliyi de açığı da bilirsin (Hz. İbrâhim)", 14, 38, 38],
  ["Hamd Allah'a", 17, 111, 111],
  ["Hz. Zekeriyyâ'nın gizli duası", 19, 4, 6],
  ["Hak ile hükmet", 21, 112, 112],
  ["Beni yalanlayanlara karşı (Hz. Nûh)", 23, 26, 26],
  ["Beni zalimlerle bırakma", 23, 94, 94],
  ["İnandık, bizi bağışla", 23, 109, 109],
  ["Beni ve müminleri kurtar (Hz. Nûh)", 26, 117, 118],
  ["Ailemi kurtar (Hz. Lût)", 26, 169, 169],
  ["Hamd ve selâm", 27, 59, 59],
  ["Kendime zulmettim (Hz. Mûsâ)", 28, 16, 16],
  ["Nimete şükür sözü (Hz. Mûsâ)", 28, 17, 17],
  ["Zalimlerden kurtar (Hz. Mûsâ)", 28, 21, 21],
  ["Doğru yola iletilme ümidi (Hz. Mûsâ)", 28, 22, 22],
  ["Bozgunculara karşı yardım (Hz. Lût)", 29, 30, 30],
  ["Hüznü gideren Allah'a hamd", 35, 34, 34],
  ["Sâlih evlât (Hz. İbrâhim)", 37, 100, 100],
  ["Selâm ve hamd", 37, 180, 182],
  ["Hz. Süleymân'ın duası", 38, 35, 35],
  ["Gökleri yaratan Allah'a yakarış", 39, 46, 46],
  ["Meleklerin müminler için duası", 40, 7, 9],
  ["İşimi Allah'a bırakırım", 40, 44, 44],
  ["Binek duası", 43, 13, 14],
  ["Azabı kaldır", 44, 12, 12],
  ["Yenik düştüm, yardım et (Hz. Nûh)", 54, 10, 10],
  ["Allah'ın güzel isimleri", 59, 22, 24],
  ["Sana dayandık (Hz. İbrâhim)", 60, 4, 5],
  ["Hz. Âsiye'nin duası", 66, 11, 11],
  ["İhlâs suresi", 112, 1, 4],
  ["Felak suresi", 113, 1, 5],
  ["Nâs suresi", 114, 1, 6],
]

// Esmâ-ül Hüsnâ — Tirmizî, Daavât 82 rivayetindeki sıralama
export const ESMA: [string, string, string][] = `الله|Allah|Bütün güzel isimleri kendinde toplayan, tek ilah
الرحمن|er-Rahmân|Dünyada bütün varlıklara merhamet eden
الرحيم|er-Rahîm|Âhirette müminlere merhamet eden
الملك|el-Melik|Mülkün gerçek sahibi, hükümdar
القدوس|el-Kuddûs|Her türlü eksiklikten uzak
السلام|es-Selâm|Esenlik veren, kullarını selamete çıkaran
المؤمن|el-Mü'min|Güven veren, kalplere iman nuru veren
المهيمن|el-Müheymin|Gözetip koruyan
العزيز|el-Azîz|İzzet sahibi, mağlup edilemeyen
الجبار|el-Cebbâr|Dilediğini yaptırmaya gücü yeten
المتكبر|el-Mütekebbir|Büyüklükte eşi olmayan
الخالق|el-Hâlık|Yaratan
البارئ|el-Bâri'|Kusursuz ve uyumlu yaratan
المصور|el-Musavvir|Her şeye şekil veren
الغفار|el-Gaffâr|Günahları çokça bağışlayan
القهار|el-Kahhâr|Her şeye galip gelen
الوهاب|el-Vehhâb|Karşılıksız bol bol veren
الرزاق|er-Rezzâk|Rızık veren
الفتاح|el-Fettâh|Hayır kapılarını açan
العليم|el-Alîm|Her şeyi bilen
القابض|el-Kâbız|Daraltan, ruhları alan
الباسط|el-Bâsıt|Genişleten, bolluk veren
الخافض|el-Hâfıd|Alçaltan
الرافع|er-Râfi'|Yükselten
المعز|el-Muizz|İzzet veren
المذل|el-Müzill|Zillete düşüren
السميع|es-Semî'|Her şeyi işiten
البصير|el-Basîr|Her şeyi gören
الحكم|el-Hakem|Hükmeden, hakkı yerine getiren
العدل|el-Adl|Mutlak adalet sahibi
اللطيف|el-Latîf|Lütufkâr, en ince işleri bilen
الخبير|el-Habîr|Her şeyin iç yüzünden haberdar
الحليم|el-Halîm|Yumuşak davranan, cezada acele etmeyen
العظيم|el-Azîm|Pek büyük, pek yüce
الغفور|el-Gafûr|Çok affeden
الشكور|eş-Şekûr|Az amele çok karşılık veren
العلي|el-Aliyy|Pek yüce
الكبير|el-Kebîr|Pek büyük
الحفيظ|el-Hafîz|Koruyan, gözeten
المقيت|el-Mukît|Her canlının gıdasını yaratan
الحسيب|el-Hasîb|Hesaba çeken, yeterli olan
الجليل|el-Celîl|Celal ve azamet sahibi
الكريم|el-Kerîm|Cömert, ikramı bol
الرقيب|er-Rakîb|Her şeyi gözetleyen
المجيب|el-Mucîb|Duaları kabul eden
الواسع|el-Vâsi'|İlmi ve rahmeti her şeyi kuşatan
الحكيم|el-Hakîm|Her işi hikmetli olan
الودود|el-Vedûd|Seven ve sevilmeye layık olan
المجيد|el-Mecîd|Şanı yüce, şerefi büyük
الباعث|el-Bâis|Ölüleri dirilten
الشهيد|eş-Şehîd|Her şeye şahit olan
الحق|el-Hakk|Varlığı gerçek olan
الوكيل|el-Vekîl|Kendisine güvenilip dayanılan
القوي|el-Kaviyy|Pek güçlü
المتين|el-Metîn|Sarsılmaz, çok sağlam
الولي|el-Veliyy|Dost ve yardımcı
الحميد|el-Hamîd|Övgüye layık olan
المحصي|el-Muhsî|Her şeyin sayısını bilen
المبدئ|el-Mübdi'|İlk defa yaratan
المعيد|el-Muîd|Yeniden yaratan
المحيي|el-Muhyî|Hayat veren
المميت|el-Mümît|Ölümü yaratan
الحي|el-Hayy|Diri, ebedî hayat sahibi
القيوم|el-Kayyûm|Her şeyi ayakta tutan
الواجد|el-Vâcid|İstediğini bulan, hiçbir şeye muhtaç olmayan
الماجد|el-Mâcid|Şanı yüce, cömert
الواحد|el-Vâhid|Tek, eşi ve benzeri olmayan
الصمد|es-Samed|Hiçbir şeye muhtaç olmayan, her şeyin O'na muhtaç olduğu
القادر|el-Kâdir|Gücü her şeye yeten
المقتدر|el-Muktedir|Kudret sahibi
المقدم|el-Mukaddim|Dilediğini öne geçiren
المؤخر|el-Muahhir|Dilediğini geri bırakan
الأول|el-Evvel|Başlangıcı olmayan
الآخر|el-Âhir|Sonu olmayan
الظاهر|ez-Zâhir|Varlığı delilleriyle apaçık olan
الباطن|el-Bâtın|Zâtının hakikati gizli olan
الوالي|el-Vâlî|Her şeyi yöneten
المتعالي|el-Müteâlî|Yüceler yücesi
البر|el-Berr|İyiliği bol olan
التواب|et-Tevvâb|Tövbeleri kabul eden
المنتقم|el-Müntekim|Suçluları hak ettikleri şekilde cezalandıran
العفو|el-Afüvv|Affeden, günahları silen
الرؤوف|er-Raûf|Çok şefkatli
مالك الملك|Mâlikü'l-mülk|Mülkün sahibi
ذو الجلال والإكرام|Zü'l-celâli ve'l-ikrâm|Celal ve ikram sahibi
المقسط|el-Muksit|Adaletle hükmeden
الجامع|el-Câmi'|Toplayan, bir araya getiren
الغني|el-Ganiyy|Zengin, hiçbir şeye muhtaç olmayan
المغني|el-Muğnî|Zengin kılan
المانع|el-Mâni'|Dilemediği şeye engel olan
الضار|ed-Dârr|Elem ve zarar veren şeyleri de yaratan
النافع|en-Nâfi'|Fayda veren
النور|en-Nûr|Âlemleri nurlandıran
الهادي|el-Hâdî|Hidayet veren
البديع|el-Bedî'|Benzersiz ve örneksiz yaratan
الباقي|el-Bâkî|Varlığı sonsuz olan
الوارث|el-Vâris|Her şeyin asıl sahibi olarak kalan
الرشيد|er-Reşîd|Doğru yolu gösteren, her işi yerinde olan
الصبور|es-Sabûr|Çok sabırlı`.split('\n').map(l => l.split('|') as [string, string, string])
