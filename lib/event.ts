/**
 * Арга хэмжээний мэдээлэл.
 * startsAt нь Улаанбаатарын цагаар (+08:00) ISO форматтай — countdown үүнийг ашиглана.
 * Хоосон ('') үлдээсэн талбар урилга дээр харагдахгүй.
 */
export const EVENT = {
  title: 'BODI Night 2027',
  startsAt: '2026-12-23T18:00:00+08:00',
  dateText: '2026.12.23 | Лхагва гараг',
  timeText: 'Зочид хүлээн авах 17:00 · Эхлэх 18:00',
  venue: 'Shangri-La Ulaanbaatar',
  address: 'Сүхбаатар дүүрэг, Олимпын гудамж 19',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shangri-La+Ulaanbaatar',
  /** RSVP хариулах хугацаа. Жишээ: '12-р сарын 21-ний дотор'. Хоосон бол «Аль болох эрт» гэж харагдана */
  rsvpDeadlineText: '',
  host: 'Б.Долгормаа, Гүйцэтгэх захирал',
  greeting:
    'Өнгөрөх оны амжилт, баяр баясгаланг хамтдаа тэмдэглэж, шинэ оны гэрэлт эхлэлийг нэгэн дор угтах BODI Night үдэшлэгт таныг хүндэтгэн урьж байна.',
  dressCode: {
    title: 'Classic Elegance',
    men: 'Бараан өнгийн костюм эсвэл tuxedo, зангиа',
    women: 'Оройн даашинз эсвэл гоёлын cocktail даашинз',
    colors: '',
  },
  /** Зочдын асуулт авах утас. Хоосон бол footer-т харагдахгүй */
  contact: '',
} as const;

/** Дугтуй нээгдэх animation-ий нийт хугацаа (globals.css-ийн delay-уудтай таарна) */
export const OPEN_MS = 8000;