import { toggleLike } from '../likeUtils';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import type { Recipe } from '@/types/recipe';

// Mock the firebase modules
jest.mock('firebase/auth');
jest.mock('firebase/firestore');

const mockedGetAuth = getAuth as jest.Mock;
const mockedDoc = doc as jest.Mock;
const mockedGetDoc = getDoc as jest.Mock;
const mockedSetDoc = setDoc as jest.Mock;
const mockedDeleteDoc = deleteDoc as jest.Mock;

describe('toggleLike', () => {
  const recipe: Recipe & { id: string } = {
    id: 'test-recipe-id',
    name: 'Test Recipe',
    ingredients: [],
    instructions: [],
    tags: [],
    imageUrl: '',
    sourceUrl: '',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create separate like documents for each user', async () => {
    // Mock User 1
    const user1Id = 'user-1';
    mockedGetAuth.mockReturnValue({ currentUser: { uid: user1Id } });
    mockedDoc.mockImplementation((db, collection, id) => ({ id }));
    mockedGetDoc.mockResolvedValue({ exists: () => false });

    await toggleLike(recipe);

    expect(mockedSetDoc).toHaveBeenCalledTimes(1);
    expect(mockedDeleteDoc).not.toHaveBeenCalled();
    expect(mockedDoc).toHaveBeenCalledWith(expect.anything(), 'liked_recipes', `${user1Id}_${recipe.id}`);


    // Mock User 2
    const user2Id = 'user-2';
    mockedGetAuth.mockReturnValue({ currentUser: { uid: user2Id } });
    mockedGetDoc.mockResolvedValue({ exists: () => false });

    await toggleLike(recipe);

    expect(mockedSetDoc).toHaveBeenCalledTimes(2);
    expect(mockedDeleteDoc).not.toHaveBeenCalled();
    expect(mockedDoc).toHaveBeenCalledWith(expect.anything(), 'liked_recipes', `${user2Id}_${recipe.id}`);
  });
});
