// Used for validating common entry types.

class Validator {
  //return nothing on success. Else, return an error message
  static validateUsername(username) {
    //username must only contain alphanumeric characters, ' ', '-', or '_'
    const usernameRegex = new RegExp('^[a-zA-Z0-9 _-]+$');

    if (!username || username.trim() === '') {
      return 'Username cannot be blank';
    }
    if (usernameRegex.test(username) === false) {
      return 'Accepted characters are a-z A-Z 0-9 _ -';
    }

    return null;
  }

  //return nothing on success. Else, return an error message
  static validatePassword(password) {
    //alphanumeric, or common symbols.
    const passwordRegex = new RegExp('^[a-zA-Z0-9!@#$%^&*()+=.,?_-]+$');

    //Somewhat arbitrary, but ensure password is fairly strong.
    if (!password || password.trim() === '' || password.length < 6) {
      return 'Password must contain at least 6 characters';
    }

    if (passwordRegex.test(password) === false) {
      return 'Accepted characters are a-z A-Z 0-9 ! @ # $ % ^ & * ( ) + = . , ? _ -';
    }

    return null;
  }

  //Nothing on success, else return an error message
  static validateMatch(entry1, entry2) {
    if (entry1 !== entry2) {
      return 'Please ensure required fields match';
    }

    return null;
  }

  //validate that the selected unit is accepted
  static validateUnits(unit) {
      if (!['metric', 'imperial'].includes(unit)) {
          return 'Invalid unit selection.';
      }
      return null
  }

  static validateTheme(theme){
    if (typeof theme !== 'boolean') {
      return 'Invalid theme selection.';
    }
    return null
  }
}

export default Validator;
