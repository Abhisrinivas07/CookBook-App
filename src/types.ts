export interface Recipe {
  id: string;
  title: string;
  description: string;
  category: 'veg' | 'non-veg';
  duration: number;
  ingredients: string[];
  instructions: string[];
  imageUrl: string;
  authorId: string;
  createdAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  preferences?: {
    theme?: 'light' | 'dark';
    favoriteCategories?: string[];
  };
}
