export const getFormattedTime = function (cookTimeForRecipe) {
    const cookTime = Number(cookTimeForRecipe);
    return cookTime != null && cookTime > 0 ?
    `${Math.floor(cookTime / 60) > 0
    ? `${Math.floor(cookTime / 60)}h `
    : ""}${cookTime % 60 > 0
    ? `${cookTime % 60} min`
    : cookTime >= 60
        ? ""
        : `${cookTime} min`}`.trim() : "N/A";
};