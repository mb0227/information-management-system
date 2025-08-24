def linearSearch(array, numToFind):
    for i in range(len(array)):
        if(array[i] == numToFind):
            return True
    return False

print(linearSearch([2,5,1,5,1,32,42,123,121,23,45], 432))