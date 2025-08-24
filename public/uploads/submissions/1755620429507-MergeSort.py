def MergeSort(array):
    if(len(array) <= 1):
        return array

    mid = len(array)//2
    leftHalf = MergeSort(array[:mid])
    rightHalf = MergeSort(array[mid:])

    return merge(leftHalf, rightHalf)

def merge(left, right):
    sortedArray = []
    i = j = 0

    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            sortedArray.append(left[i])
            i += 1
        else:
            sortedArray.append(right[j])
            j += 1

    sortedArray.extend(left[i:])
    sortedArray.extend(right[j:])

    return sortedArray

print(MergeSort([4,1,24,2,23,10,0,190]))