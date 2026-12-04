import { Link } from 'react-router-dom'
import { MapPin, Compass, Store, Map } from 'lucide-react'
import { useLocale } from '../../../context/LocaleContext'
import Logo from '../../common/Logo/Logo'
import './Footer.css'

export default function Footer() {
  const { locale, t } = useLocale()
  const year = new Date().getFullYear()

  const exploreLinks = [
    { to: '/explore', label: t('nav.explore'), icon: Compass },
    { to: '/stores', label: t('nav.stores'), icon: Store },
    { to: '/map', label: t('nav.map'), icon: Map },
  ]

  return (
    <footer className="footer">
      <div className="footer__glow" aria-hidden="true" />
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo href="/" size="default" />
            <p className="footer__tagline">
              {locale === 'ar'
                ? 'وجهتك لاكتشاف أفضل عروض الموضة والأحذية في الأقصر.'
                : 'Your destination for discovering the best fashion and footwear deals in Luxor.'}
            </p>
            <div className="footer__location">
              <MapPin size={16} aria-hidden="true" />
              <span>{locale === 'ar' ? 'الأقصر، مصر' : 'Luxor, Egypt'}</span>
            </div>
          </div>

          <div className="footer__columns">
            <div className="footer__col">
              <h3 className="footer__heading">{locale === 'ar' ? 'استكشف' : 'Discover'}</h3>
              <nav className="footer__links" aria-label={locale === 'ar' ? 'روابط الاستكشاف' : 'Discover links'}>
                {exploreLinks.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} className="footer__link">
                    <Icon size={16} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="footer__col">
              <h3 className="footer__heading">{locale === 'ar' ? 'الفئات' : 'Categories'}</h3>
              <div className="footer__links">
                <Link to="/explore?category=men" className="footer__link"><span>{locale === 'ar' ? 'رجالي' : 'Men'}</span></Link>
                <Link to="/explore?category=women" className="footer__link"><span>{locale === 'ar' ? 'حريمي' : 'Women'}</span></Link>
                <Link to="/explore?category=kids" className="footer__link"><span>{locale === 'ar' ? 'أطفال' : 'Kids'}</span></Link>
                <Link to="/explore?category=shoes" className="footer__link"><span>{locale === 'ar' ? 'أحذية' : 'Shoes'}</span></Link>
              </div>
            </div>

            <div className="footer__col">
              <h3 className="footer__heading">{locale === 'ar' ? 'تجربة SALEZ' : 'The SALEZ Experience'}</h3>
              <p className="footer__note">
                {locale === 'ar'
                  ? 'عروض مختارة، متاجر محلية، وتجربة تسوق أنيقة — في مكان واحد.'
                  : 'Curated deals, local stores, and an elegant shopping experience — all in one place.'}
              </p>
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copy">© {year} SALEZ. {locale === 'ar' ? 'كل الحقوق محفوظة.' : 'All rights reserved.'}</p>
          <p className="footer__crafted">{locale === 'ar' ? 'صُنع بعناية للأقصر' : 'Crafted for Luxor'}</p>
        </div>
      </div>
    </footer>
  )
}
