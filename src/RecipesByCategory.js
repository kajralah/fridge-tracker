import { useEffect, useState } from "react";
import Header from './Header';
import LeftNavigation from './LeftNavigation';
import { useNavigate, useParams, Link } from "react-router-dom";
import { getRecipes, getCategoryId } from './api/recipes';
import { getFormattedTime } from './helpers/recipesHelper';
import './css/RecipesList.css';
import cookTimeIcon from "./img/cook_time.png";

export default function RecipesByCategory() {
  const { categoryName } = useParams();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [randomRecipe, setRandomRecipe] = useState(null);
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const navigate = useNavigate();

  const fetchRecipes = async () => {
    setLoading(true);

    const { data: category, error: catError } = await getCategoryId(categoryName);

    if (catError || !category) {
      setRecipes([]);
      setLoading(false);
      return;
    }

    const { data, error } = await getRecipes(category.id);

    if (error) {
      console.error("Error fetching recipes:", error);
      setRecipes([]);
    } else {
      setRecipes(data);
    }
      setLoading(false);
  };

  const selectRandomRecipe = () => {
    if (recipes.length === 0) return;

    const randomIndex = Math.floor(Math.random() * recipes.length);
    setRandomRecipe(recipes[randomIndex]);
  };

  useEffect(() => {
    fetchRecipes();
  }, [categoryName]);
  
  if (loading) return <p>Loading recipes...</p>;
  if (recipes.length === 0) 
    return <div>
      <Link to="/recipes" style={{marginLeft: '20px'}}>← Back to recipes</Link>
      <p>No recipes found.</p>
    </div>

  const sortedRecipes = [...recipes].sort((a, b) => {
    let comparison = 0;

    if (sortBy === "name") {
      comparison = a.name.localeCompare(b.name);
    } 
    else if (sortBy === "time") {
      comparison = (a.cook_time ?? 0) - (b.cook_time ?? 0);
    }

    return sortOrder === "asc" ? comparison : -comparison;
  });

  return (
    <div className="full-height wrapper">
        <Header />
        <hr/>
        <div className="recipesListContainer full-height">
            <LeftNavigation />
            <div className="recipesContainer">
              <div className="recipes-controls">
                <button
                  className="randomButton"
                  onClick={selectRandomRecipe}
                >
                  🎲 Random Recipe
                </button>

                <div className="sort-container">
                  <label htmlFor="sortBy">Sort by:</label>

                  <select
                    id="sortBy"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="name">Name</option>
                    <option value="time">Cooking Time</option>
                  </select>

                  <button
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                    className="sort-order-button"
                    title="Change sorting order"
                  >
                    {sortOrder === "asc" ? "↑" : "↓"}
                  </button>
                </div>
              </div>
                {randomRecipe && (
                    <div className="random-recipe-result">
                      <h3>Today's random recipe:</h3>

                      {randomRecipe.image_url && (
                        <img
                          src={randomRecipe.image_url}
                          alt={randomRecipe.name}
                        />
                      )}

                      <h2>{randomRecipe.name}</h2>

                      <p>
                        Cooking time: {getFormattedTime(randomRecipe.cook_time)}
                      </p>
                    </div>
                )}

              <ul className="recipes-grid">
                  {sortedRecipes.map((recipe) => {
                      const formattedCookTime = getFormattedTime(recipe.cook_time);
                      return (
                        <li key={recipe.id} className="recipe-card" 
                          onClick={() => navigate(`/recipes/${recipe.id}`)}>
                            {recipe.image_url && (
                              <img
                                src={recipe.image_url}
                                alt={recipe.name}
                                className="recipe-card-image"
                              />
                            )}
                              <h2>{recipe.name}</h2>
                              
                              <div className="recipe-cook-time">
                              <img
                                  src={cookTimeIcon}
                                  alt=""
                                  className="icon"
                              />
                              <span>
                                  {formattedCookTime === "N/A"
                                  ? "Time not specified"
                                  : formattedCookTime}
                              </span>
                              </div>
                        </li>
                    );
                  })}
                  </ul>
                </div>
            </div>
        </div>
    );
}