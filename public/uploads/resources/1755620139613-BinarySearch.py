def binarySearchIterative(array, numToFind):
    left, right = 0, len(array) - 1
    found = False
    while left <= right:
        mid = (left + right) // 2
        if array[mid] == numToFind:
            found = True
            right = mid - 1
        elif array[mid] < numToFind:
            left = mid + 1
        else:
            right = mid - 1
    return found

def binarySearchRecursive(array, left, right, numToFind):
    if left <= right:
        mid = (left + right) // 2
        if array[mid] == numToFind:
            return True
        elif array[mid] < numToFind:
            return binarySearchRecursive(array, mid + 1, right, numToFind)
        else:
            return binarySearchRecursive(array, left, mid - 1, numToFind)
    return False
            
print(binarySearchRecursive([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], 0, 14, 12))