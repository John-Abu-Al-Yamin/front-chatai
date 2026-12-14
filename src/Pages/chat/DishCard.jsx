import DishImageGallery from "./DishImageGallery";

function DishCard({ dish }) {
  if (!dish) return null;
  const images = Array.isArray(dish.images) ? dish.images : [];

  return (
    <article className="assistant-dish-card">
      <DishImageGallery dishName={dish.name} images={images} />
    </article>
  );
}

export default DishCard;
