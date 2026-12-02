import { useNavigate } from 'react-router-dom';
import { ListingCard } from '../marketplace/ListingCard';
import { useFavourites } from '../../context/FavouritesContext';

export function RelatedListings({ listings }) {
  const navigate = useNavigate();
  const { favourites, toggleFavourite } = useFavourites();

  if (!listings || listings.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 pt-12 border-t border-[#E9E8E3]">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A98750]">
            Discover More
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#202020]">
            You may also like
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {listings.map((item) => (
          <ListingCard
            key={item.id}
            listing={item}
            isFavourite={favourites.includes(item.id)}
            onToggleFavourite={toggleFavourite}
            onSelect={(selected) => navigate(`/listing/${selected.id}`)}
          />
        ))}
      </div>
    </section>
  );
}
