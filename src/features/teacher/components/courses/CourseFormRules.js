export const fieldRules = {
  title: [
    {required: true, message: 'Course title is required'},
    {min: 3, message: 'Title must be at least 3 characters'},
    {max: 150, message: 'Title cannot exceed 150 characters'},
  ],
  description: [
    {required: true, message: 'Course description is required'},
  ],
  difficulty: [
    {required: true, message: 'Please select a difficulty level'},
  ],
  thumbnailUrl: [
    {type: 'url', message: 'Enter a valid image URL'},
  ],
};
